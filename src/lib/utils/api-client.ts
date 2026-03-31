/**
 * Enhanced API client with error handling, retry mechanisms, and loading states
 * Provides a consistent interface for all API operations
 */

import { 
  AppError, 
  ErrorCode, 
  withRetry, 
  convertToAppError, 
  globalLoadingManager,
  DEFAULT_RETRY_CONFIG,
  type RetryConfig 
} from './error'
import type { ApiResponse } from '@/types/api'

// API client configuration
export interface ApiClientConfig {
  baseUrl?: string
  timeout?: number
  retryConfig?: Partial<RetryConfig>
  defaultHeaders?: Record<string, string>
}

// Request options
export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  headers?: Record<string, string>
  body?: any
  timeout?: number
  retryConfig?: Partial<RetryConfig>
  skipRetry?: boolean
  loadingMessage?: string
  showGlobalLoading?: boolean
}

// Default configuration
const DEFAULT_CONFIG: Required<ApiClientConfig> = {
  baseUrl: '',
  timeout: 30000, // 30 seconds
  retryConfig: DEFAULT_RETRY_CONFIG,
  defaultHeaders: {
    'Content-Type': 'application/json',
  }
}

export class ApiClient {
  private config: Required<ApiClientConfig>
  
  constructor(config: ApiClientConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }
  
  /**
   * Make an API request with error handling and retry logic
   */
  async request<T = any>(
    url: string, 
    options: RequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const {
      method = 'GET',
      headers = {},
      body,
      timeout = this.config.timeout,
      retryConfig = {},
      skipRetry = false,
      loadingMessage,
      showGlobalLoading = true
    } = options
    
    const fullUrl = url.startsWith('http') ? url : `${this.config.baseUrl}${url}`
    const finalHeaders = { ...this.config.defaultHeaders, ...headers }
    
    // Show loading state
    if (showGlobalLoading) {
      globalLoadingManager.setLoading(true, loadingMessage || `${method} ${url}`)
    }
    
    try {
      const operation = async (): Promise<ApiResponse<T>> => {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), timeout)
        
        try {
          const response = await fetch(fullUrl, {
            method,
            headers: finalHeaders,
            body: body ? JSON.stringify(body) : undefined,
            signal: controller.signal,
          })
          
          clearTimeout(timeoutId)
          
          // Handle different response types
          let responseData: any
          const contentType = response.headers.get('content-type')
          
          if (contentType?.includes('application/json')) {
            responseData = await response.json()
          } else {
            responseData = await response.text()
          }
          
          // Handle HTTP errors
          if (!response.ok) {
            const errorMessage = responseData?.error || 
                               responseData?.message || 
                               `HTTP ${response.status}: ${response.statusText}`
            
            throw new AppError(
              errorMessage,
              this.mapHttpStatusToErrorCode(response.status),
              response.status,
              true,
              responseData
            )
          }
          
          // Return successful response
          return responseData as ApiResponse<T>
          
        } catch (error) {
          clearTimeout(timeoutId)
          
          // Handle abort/timeout
          if (error instanceof Error && error.name === 'AbortError') {
            throw new AppError(
              'Request timed out',
              ErrorCode.TIMEOUT_ERROR,
              408,
              true
            )
          }
          
          // Handle network errors
          if (error instanceof TypeError && error.message.includes('fetch')) {
            throw new AppError(
              'Network connection failed',
              ErrorCode.NETWORK_ERROR,
              503,
              true
            )
          }
          
          throw error
        }
      }
      
      // Execute with or without retry
      if (skipRetry) {
        return await operation()
      } else {
        const finalRetryConfig = { ...this.config.retryConfig, ...retryConfig }
        return await withRetry(operation, finalRetryConfig)
      }
      
    } catch (error) {
      const appError = convertToAppError(error)
      
      // Log error for debugging
      console.error(`API Error [${method} ${url}]:`, {
        error: appError,
        body,
        headers: finalHeaders
      })
      
      // Return error response
      return {
        success: false,
        error: appError.message,
        code: appError.code,
        timestamp: appError.timestamp,
        ...(appError.details && { details: appError.details })
      } as ApiResponse<T>
      
    } finally {
      // Hide loading state
      if (showGlobalLoading) {
        globalLoadingManager.setLoading(false)
      }
    }
  }
  
  /**
   * Convenience methods for different HTTP verbs
   */
  async get<T = any>(url: string, options: Omit<RequestOptions, 'method'> = {}): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...options, method: 'GET' })
  }
  
  async post<T = any>(url: string, body?: any, options: Omit<RequestOptions, 'method' | 'body'> = {}): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...options, method: 'POST', body })
  }
  
  async put<T = any>(url: string, body?: any, options: Omit<RequestOptions, 'method' | 'body'> = {}): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...options, method: 'PUT', body })
  }
  
  async patch<T = any>(url: string, body?: any, options: Omit<RequestOptions, 'method' | 'body'> = {}): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...options, method: 'PATCH', body })
  }
  
  async delete<T = any>(url: string, options: Omit<RequestOptions, 'method'> = {}): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...options, method: 'DELETE' })
  }
  
  /**
   * Map HTTP status codes to error codes
   */
  private mapHttpStatusToErrorCode(status: number): ErrorCode {
    switch (status) {
      case 400:
        return ErrorCode.VALIDATION_ERROR
      case 401:
        return ErrorCode.UNAUTHORIZED
      case 403:
        return ErrorCode.FORBIDDEN
      case 404:
        return ErrorCode.RESOURCE_NOT_FOUND
      case 409:
        return ErrorCode.DUPLICATE_RESOURCE
      case 408:
        return ErrorCode.TIMEOUT_ERROR
      case 422:
        return ErrorCode.INVALID_INPUT
      case 503:
        return ErrorCode.SERVICE_UNAVAILABLE
      default:
        return status >= 500 ? ErrorCode.INTERNAL_ERROR : ErrorCode.NETWORK_ERROR
    }
  }
}

// Default API client instance
export const apiClient = new ApiClient()

// Utility functions for common operations
export async function handleApiResponse<T>(
  response: ApiResponse<T>,
  operation: string = 'operation'
): Promise<T> {
  if (response.success && response.data !== undefined) {
    return response.data
  }
  
  throw new AppError(
    response.error || `Failed to complete ${operation}`,
    (response as any).code || ErrorCode.INTERNAL_ERROR,
    500,
    true,
    (response as any).details
  )
}

// Enhanced fetch wrapper with error handling
export async function safeFetch<T = any>(
  url: string,
  options: RequestOptions = {}
): Promise<T> {
  const response = await apiClient.request<T>(url, options)
  return handleApiResponse(response, `fetch ${url}`)
}