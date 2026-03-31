/**
 * Unit tests for error handling utilities
 * Tests error classification, conversion, and user-friendly messaging
 */

import { describe, test, expect, vi, beforeEach } from 'vitest'
import { ZodError, z } from 'zod'
import {
  AppError,
  ErrorCode,
  convertToAppError,
  getUserFriendlyMessage,
  formatErrorResponse,
  formatValidationErrors,
  isNetworkError,
  isValidationError,
  isDatabaseError,
  withRetry,
  DEFAULT_RETRY_CONFIG,
  LoadingManager,
  globalLoadingManager
} from '../error'

describe('Error Handling Utilities', () => {
  describe('AppError', () => {
    test('should create AppError with default values', () => {
      const error = new AppError('Test error')
      
      expect(error.message).toBe('Test error')
      expect(error.code).toBe(ErrorCode.INTERNAL_ERROR)
      expect(error.statusCode).toBe(500)
      expect(error.isOperational).toBe(true)
      expect(error.timestamp).toBeDefined()
      expect(error.name).toBe('AppError')
    })

    test('should create AppError with custom values', () => {
      const details = { field: 'name', value: 'invalid' }
      const error = new AppError(
        'Validation failed',
        ErrorCode.VALIDATION_ERROR,
        400,
        true,
        details
      )
      
      expect(error.message).toBe('Validation failed')
      expect(error.code).toBe(ErrorCode.VALIDATION_ERROR)
      expect(error.statusCode).toBe(400)
      expect(error.isOperational).toBe(true)
      expect(error.details).toEqual(details)
    })
  })

  describe('Error Classification', () => {
    test('should identify network errors correctly', () => {
      const networkError = new Error('fetch failed')
      const appNetworkError = new AppError('Network failed', ErrorCode.NETWORK_ERROR)
      const otherError = new Error('validation failed')
      
      expect(isNetworkError(networkError)).toBe(true)
      expect(isNetworkError(appNetworkError)).toBe(true)
      expect(isNetworkError(otherError)).toBe(false)
    })

    test('should identify validation errors correctly', () => {
      const schema = z.object({ name: z.string() })
      const zodError = new ZodError([])
      const appValidationError = new AppError('Invalid', ErrorCode.VALIDATION_ERROR)
      const otherError = new Error('network failed')
      
      expect(isValidationError(zodError)).toBe(true)
      expect(isValidationError(appValidationError)).toBe(true)
      expect(isValidationError(otherError)).toBe(false)
    })

    test('should identify database errors correctly', () => {
      const dbError = new Error('database connection failed')
      const prismaError = new Error('prisma error occurred')
      const appDbError = new AppError('DB failed', ErrorCode.DATABASE_ERROR)
      const otherError = new Error('validation failed')
      
      expect(isDatabaseError(dbError)).toBe(true)
      expect(isDatabaseError(prismaError)).toBe(true)
      expect(isDatabaseError(appDbError)).toBe(true)
      expect(isDatabaseError(otherError)).toBe(false)
    })
  })

  describe('Error Conversion', () => {
    test('should convert ZodError to AppError', () => {
      const schema = z.object({ name: z.string().min(1) })
      try {
        schema.parse({ name: '' })
      } catch (zodError) {
        const appError = convertToAppError(zodError)
        
        expect(appError).toBeInstanceOf(AppError)
        expect(appError.code).toBe(ErrorCode.VALIDATION_ERROR)
        expect(appError.statusCode).toBe(400)
        expect(appError.details).toBeDefined()
      }
    })

    test('should convert network Error to AppError', () => {
      const networkError = new Error('fetch failed')
      const appError = convertToAppError(networkError)
      
      expect(appError).toBeInstanceOf(AppError)
      expect(appError.code).toBe(ErrorCode.NETWORK_ERROR)
      expect(appError.statusCode).toBe(503)
    })

    test('should convert database Error to AppError', () => {
      const dbError = new Error('database connection failed')
      const appError = convertToAppError(dbError)
      
      expect(appError).toBeInstanceOf(AppError)
      expect(appError.code).toBe(ErrorCode.DATABASE_ERROR)
      expect(appError.statusCode).toBe(500)
    })

    test('should convert generic Error to AppError', () => {
      const genericError = new Error('something went wrong')
      const appError = convertToAppError(genericError)
      
      expect(appError).toBeInstanceOf(AppError)
      expect(appError.code).toBe(ErrorCode.INTERNAL_ERROR)
      expect(appError.message).toBe('something went wrong')
    })

    test('should handle unknown error types', () => {
      const unknownError = 'string error'
      const appError = convertToAppError(unknownError)
      
      expect(appError).toBeInstanceOf(AppError)
      expect(appError.code).toBe(ErrorCode.INTERNAL_ERROR)
      expect(appError.isOperational).toBe(false)
    })
  })

  describe('User-Friendly Messages', () => {
    test('should return user-friendly message for AppError', () => {
      const error = new AppError('Technical error', ErrorCode.NETWORK_ERROR)
      const message = getUserFriendlyMessage(error)
      
      expect(message).toBe('Network error occurred. Please try again')
    })

    test('should return user-friendly message for generic Error', () => {
      const error = new Error('database connection failed')
      const message = getUserFriendlyMessage(error)
      
      expect(message).toBe('Unable to save your changes. Please try again')
    })

    test('should return user-friendly message for string error', () => {
      const error = 'Something bad happened'
      const message = getUserFriendlyMessage(error)
      
      expect(message).toBe('Something went wrong. Please try again')
    })
  })

  describe('Error Response Formatting', () => {
    test('should format AppError for API response', () => {
      const error = new AppError(
        'Validation failed',
        ErrorCode.VALIDATION_ERROR,
        400,
        true,
        { field: 'name' }
      )
      
      const response = formatErrorResponse(error)
      
      expect(response).toEqual({
        success: false,
        error: 'Validation failed',
        code: ErrorCode.VALIDATION_ERROR,
        timestamp: error.timestamp,
        details: { field: 'name' }
      })
    })

    test('should format validation errors', () => {
      const schema = z.object({
        name: z.string().min(1, 'Name is required'),
        email: z.string().email('Invalid email')
      })
      
      try {
        schema.parse({ name: '', email: 'invalid' })
      } catch (zodError) {
        const formatted = formatValidationErrors(zodError as ZodError)
        
        expect(formatted).toHaveProperty('name')
        expect(formatted).toHaveProperty('email')
        expect(formatted.name).toBe('Name is required')
        expect(formatted.email).toBe('Invalid email')
      }
    })
  })

  describe('Retry Mechanism', () => {
    beforeEach(() => {
      vi.clearAllMocks()
    })

    test('should retry retryable errors', async () => {
      let attempts = 0
      const operation = vi.fn().mockImplementation(() => {
        attempts++
        if (attempts < 3) {
          throw new AppError('Network failed', ErrorCode.NETWORK_ERROR)
        }
        return Promise.resolve('success')
      })

      const result = await withRetry(operation, { maxAttempts: 3 })
      
      expect(result).toBe('success')
      expect(operation).toHaveBeenCalledTimes(3)
    })

    test('should not retry non-retryable errors', async () => {
      const operation = vi.fn().mockRejectedValue(
        new AppError('Validation failed', ErrorCode.VALIDATION_ERROR)
      )

      await expect(withRetry(operation)).rejects.toThrow('Validation failed')
      expect(operation).toHaveBeenCalledTimes(1)
    })

    test('should respect max attempts', async () => {
      const operation = vi.fn().mockRejectedValue(
        new AppError('Network failed', ErrorCode.NETWORK_ERROR)
      )

      await expect(withRetry(operation, { maxAttempts: 2 })).rejects.toThrow('Network failed')
      expect(operation).toHaveBeenCalledTimes(2)
    })

    test('should apply exponential backoff', async () => {
      const operation = vi.fn().mockRejectedValue(
        new AppError('Network failed', ErrorCode.NETWORK_ERROR)
      )
      
      const startTime = Date.now()
      
      await expect(withRetry(operation, { 
        maxAttempts: 2,
        baseDelay: 100,
        backoffMultiplier: 2
      })).rejects.toThrow('Network failed')
      
      const endTime = Date.now()
      const elapsed = endTime - startTime
      
      // Should have waited at least the base delay
      expect(elapsed).toBeGreaterThan(100)
    })
  })

  describe('Loading Manager', () => {
    let loadingManager: LoadingManager

    beforeEach(() => {
      loadingManager = new LoadingManager()
    })

    test('should manage loading state', () => {
      const listener = vi.fn()
      loadingManager.subscribe(listener)
      
      loadingManager.setLoading(true, 'Loading data')
      
      expect(listener).toHaveBeenCalledWith({
        isLoading: true,
        operation: 'Loading data'
      })
      
      loadingManager.setLoading(false)
      
      expect(listener).toHaveBeenCalledWith({
        isLoading: false
      })
    })

    test('should return current state', () => {
      loadingManager.setLoading(true, 'Processing', 50)
      
      const state = loadingManager.getState()
      
      expect(state).toEqual({
        isLoading: true,
        operation: 'Processing',
        progress: 50
      })
    })

    test('should handle subscription cleanup', () => {
      const listener = vi.fn()
      const unsubscribe = loadingManager.subscribe(listener)
      
      loadingManager.setLoading(true)
      expect(listener).toHaveBeenCalledTimes(1)
      
      unsubscribe()
      loadingManager.setLoading(false)
      
      // Should not be called after unsubscribe
      expect(listener).toHaveBeenCalledTimes(1)
    })
  })

  describe('Global Loading Manager', () => {
    test('should be a singleton instance', () => {
      expect(globalLoadingManager).toBeInstanceOf(LoadingManager)
    })

    test('should maintain state across imports', () => {
      globalLoadingManager.setLoading(true, 'Global operation')
      
      const state = globalLoadingManager.getState()
      expect(state.isLoading).toBe(true)
      expect(state.operation).toBe('Global operation')
      
      // Cleanup
      globalLoadingManager.setLoading(false)
    })
  })
})