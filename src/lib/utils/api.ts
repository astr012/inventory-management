import { ApiResponse, ApiError } from '../../types/api'

/**
 * Create a standardized API response
 */
export function createApiResponse<T>(
  data?: T,
  message?: string,
  success: boolean = true
): ApiResponse<T> {
  return {
    success,
    data,
    message,
  }
}

/**
 * Create a standardized API error response
 */
export function createApiError(
  message: string,
  code: string = 'UNKNOWN_ERROR',
  details?: any[]
): ApiResponse {
  return {
    success: false,
    error: code,
    message,
    data: details ? { details } : undefined,
  }
}

/**
 * Handle API errors consistently
 */
export function handleApiError(error: unknown): ApiResponse {
  if (error instanceof Error) {
    return createApiError(error.message, 'INTERNAL_ERROR')
  }
  
  return createApiError('An unexpected error occurred', 'UNKNOWN_ERROR')
}

/**
 * Validate required environment variables
 */
export function validateEnvVars(requiredVars: string[]): void {
  const missing = requiredVars.filter(varName => !process.env[varName])
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
  }
}

/**
 * Create pagination metadata
 */
export function createPaginationMeta(
  page: number,
  limit: number,
  total: number
) {
  const totalPages = Math.ceil(total / limit)
  
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  }
}

/**
 * Parse query parameters with type safety
 */
export function parseQueryParams(searchParams: URLSearchParams) {
  return {
    page: parseInt(searchParams.get('page') || '1', 10),
    limit: Math.min(parseInt(searchParams.get('limit') || '20', 10), 100),
    search: searchParams.get('search') || undefined,
    categoryId: searchParams.get('categoryId') || undefined,
    status: searchParams.get('status') || undefined,
    sortBy: searchParams.get('sortBy') || undefined,
    sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'asc',
  }
}

/**
 * Create URL with query parameters
 */
export function createUrlWithParams(
  baseUrl: string,
  params: Record<string, string | number | undefined>
): string {
  const url = new URL(baseUrl, window.location.origin)
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value))
    }
  })
  
  return url.toString()
}

/**
 * Retry API calls with exponential backoff
 */
export async function retryApiCall<T>(
  apiCall: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await apiCall()
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error')
      
      if (attempt === maxRetries) {
        throw lastError
      }
      
      // Exponential backoff with jitter
      const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 1000
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
  
  throw lastError!
}

/**
 * Check if response is successful
 */
export function isApiSuccess<T>(response: ApiResponse<T>): response is ApiResponse<T> & { success: true } {
  return response.success === true
}

/**
 * Extract error message from API response
 */
export function getErrorMessage(response: ApiResponse | Error): string {
  if (response instanceof Error) {
    return response.message
  }
  
  return response.error || response.message || 'An unexpected error occurred'
}