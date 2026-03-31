/**
 * Centralized error handling utilities for AetherStock
 * Provides consistent error handling, user-friendly messages, and retry mechanisms
 */

import { ZodError } from 'zod'

// Error types and codes
export enum ErrorCode {
  // Validation errors
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_INPUT = 'INVALID_INPUT',
  
  // Database errors
  DATABASE_ERROR = 'DATABASE_ERROR',
  CONNECTION_ERROR = 'CONNECTION_ERROR',
  CONSTRAINT_VIOLATION = 'CONSTRAINT_VIOLATION',
  
  // Network errors
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  
  // Business logic errors
  RESOURCE_NOT_FOUND = 'RESOURCE_NOT_FOUND',
  DUPLICATE_RESOURCE = 'DUPLICATE_RESOURCE',
  INSUFFICIENT_STOCK = 'INSUFFICIENT_STOCK',
  
  // Authentication/Authorization
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  
  // System errors
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
}

// Custom error class with enhanced information
export class AppError extends Error {
  public readonly code: ErrorCode
  public readonly statusCode: number
  public readonly isOperational: boolean
  public readonly timestamp: string
  public readonly details?: any

  constructor(
    message: string,
    code: ErrorCode = ErrorCode.INTERNAL_ERROR,
    statusCode: number = 500,
    isOperational: boolean = true,
    details?: any
  ) {
    super(message)
    
    this.name = 'AppError'
    this.code = code
    this.statusCode = statusCode
    this.isOperational = isOperational
    this.timestamp = new Date().toISOString()
    this.details = details

    // Maintains proper stack trace for where our error was thrown
    Error.captureStackTrace(this, AppError)
  }
}

// User-friendly error messages mapping
export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  [ErrorCode.VALIDATION_ERROR]: 'Please check your input and try again',
  [ErrorCode.INVALID_INPUT]: 'The information provided is not valid',
  [ErrorCode.DATABASE_ERROR]: 'Unable to save your changes. Please try again',
  [ErrorCode.CONNECTION_ERROR]: 'Connection issue detected. Please check your internet connection',
  [ErrorCode.CONSTRAINT_VIOLATION]: 'This action conflicts with existing data',
  [ErrorCode.NETWORK_ERROR]: 'Network error occurred. Please try again',
  [ErrorCode.TIMEOUT_ERROR]: 'Request timed out. Please try again',
  [ErrorCode.RESOURCE_NOT_FOUND]: 'The requested item could not be found',
  [ErrorCode.DUPLICATE_RESOURCE]: 'This item already exists',
  [ErrorCode.INSUFFICIENT_STOCK]: 'Not enough stock available for this operation',
  [ErrorCode.UNAUTHORIZED]: 'Please log in to continue',
  [ErrorCode.FORBIDDEN]: 'You do not have permission to perform this action',
  [ErrorCode.INTERNAL_ERROR]: 'Something went wrong. Please try again',
  [ErrorCode.SERVICE_UNAVAILABLE]: 'Service is temporarily unavailable. Please try again later',
}

// Error classification functions
export function isNetworkError(error: unknown): boolean {
  if (error instanceof AppError) {
    return [ErrorCode.NETWORK_ERROR, ErrorCode.CONNECTION_ERROR, ErrorCode.TIMEOUT_ERROR].includes(error.code)
  }
  
  if (error instanceof Error) {
    const message = error.message.toLowerCase()
    // Check for database-specific terms first to avoid false positives
    if (message.includes('database') || message.includes('prisma') || message.includes('sql')) {
      return false
    }
    return message.includes('network') || 
           message.includes('fetch') || 
           message.includes('connection') ||
           message.includes('timeout')
  }
  
  return false
}

export function isValidationError(error: unknown): boolean {
  return error instanceof ZodError || 
         (error instanceof AppError && error.code === ErrorCode.VALIDATION_ERROR)
}

export function isDatabaseError(error: unknown): boolean {
  if (error instanceof AppError) {
    return [ErrorCode.DATABASE_ERROR, ErrorCode.CONNECTION_ERROR, ErrorCode.CONSTRAINT_VIOLATION].includes(error.code)
  }
  
  if (error instanceof Error) {
    const message = error.message.toLowerCase()
    return message.includes('database') || 
           message.includes('prisma') || 
           message.includes('sql')
  }
  
  return false
}

// Error conversion utilities
export function convertToAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error
  }
  
  if (error instanceof ZodError) {
    return new AppError(
      'Validation failed',
      ErrorCode.VALIDATION_ERROR,
      400,
      true,
      error.issues
    )
  }
  
  if (error instanceof Error) {
    // Network errors
    if (isNetworkError(error)) {
      return new AppError(
        ERROR_MESSAGES[ErrorCode.NETWORK_ERROR],
        ErrorCode.NETWORK_ERROR,
        503,
        true
      )
    }
    
    // Database errors
    if (isDatabaseError(error)) {
      return new AppError(
        ERROR_MESSAGES[ErrorCode.DATABASE_ERROR],
        ErrorCode.DATABASE_ERROR,
        500,
        true
      )
    }
    
    // Generic error
    return new AppError(
      error.message || ERROR_MESSAGES[ErrorCode.INTERNAL_ERROR],
      ErrorCode.INTERNAL_ERROR,
      500,
      true
    )
  }
  
  // Unknown error type
  return new AppError(
    ERROR_MESSAGES[ErrorCode.INTERNAL_ERROR],
    ErrorCode.INTERNAL_ERROR,
    500,
    false
  )
}

// Get user-friendly error message
export function getUserFriendlyMessage(error: unknown): string {
  const appError = convertToAppError(error)
  return ERROR_MESSAGES[appError.code] || appError.message
}

// Format error for API response
export function formatErrorResponse(error: unknown) {
  const appError = convertToAppError(error)
  
  return {
    success: false,
    error: appError.message,
    code: appError.code,
    timestamp: appError.timestamp,
    ...(appError.details && { details: appError.details })
  }
}

// Format validation errors specifically
export function formatValidationErrors(error: ZodError): Record<string, string> {
  const errors: Record<string, string> = {}
  
  error.issues.forEach((issue) => {
    const path = issue.path.join('.')
    errors[path] = issue.message
  })
  
  return errors
}

// Retry configuration
export interface RetryConfig {
  maxAttempts: number
  baseDelay: number
  maxDelay: number
  backoffMultiplier: number
  retryableErrors: ErrorCode[]
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxAttempts: 3,
  baseDelay: 1000, // 1 second
  maxDelay: 10000, // 10 seconds
  backoffMultiplier: 2,
  retryableErrors: [
    ErrorCode.NETWORK_ERROR,
    ErrorCode.CONNECTION_ERROR,
    ErrorCode.TIMEOUT_ERROR,
    ErrorCode.SERVICE_UNAVAILABLE,
  ]
}

// Retry utility function
export async function withRetry<T>(
  operation: () => Promise<T>,
  config: Partial<RetryConfig> = {}
): Promise<T> {
  const finalConfig = { ...DEFAULT_RETRY_CONFIG, ...config }
  let lastError: AppError
  
  for (let attempt = 1; attempt <= finalConfig.maxAttempts; attempt++) {
    try {
      return await operation()
    } catch (error) {
      const appError = convertToAppError(error)
      lastError = appError
      
      // Don't retry if error is not retryable
      if (!finalConfig.retryableErrors.includes(appError.code)) {
        throw appError
      }
      
      // Don't retry on last attempt
      if (attempt === finalConfig.maxAttempts) {
        throw appError
      }
      
      // Calculate delay with exponential backoff
      const delay = Math.min(
        finalConfig.baseDelay * Math.pow(finalConfig.backoffMultiplier, attempt - 1),
        finalConfig.maxDelay
      )
      
      // Add jitter to prevent thundering herd
      const jitteredDelay = delay + Math.random() * 1000
      
      await new Promise(resolve => setTimeout(resolve, jitteredDelay))
    }
  }
  
  throw lastError!
}

// Loading state management
export interface LoadingState {
  isLoading: boolean
  operation?: string
  progress?: number
}

export class LoadingManager {
  private listeners: Set<(state: LoadingState) => void> = new Set()
  private currentState: LoadingState = { isLoading: false }
  
  subscribe(listener: (state: LoadingState) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }
  
  setLoading(isLoading: boolean, operation?: string, progress?: number): void {
    this.currentState = { isLoading, operation, progress }
    this.listeners.forEach(listener => listener(this.currentState))
  }
  
  getState(): LoadingState {
    return { ...this.currentState }
  }
}

// Global loading manager instance
export const globalLoadingManager = new LoadingManager()