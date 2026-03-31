/**
 * Unit tests for useErrorHandler hook
 * Tests error state management and user-friendly error display
 */

import { describe, test, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useErrorHandler } from '../useErrorHandler'
import { AppError, ErrorCode } from '@/lib/utils/error'

describe('useErrorHandler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Mock console.error to avoid noise in tests
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  test('should initialize with no error', () => {
    const { result } = renderHook(() => useErrorHandler())

    expect(result.current.error).toBeNull()
    expect(result.current.hasError).toBe(false)
    expect(result.current.userMessage).toBe('')
    expect(result.current.isRetryableError).toBe(false)
  })

  test('should set error from AppError', () => {
    const { result } = renderHook(() => useErrorHandler())
    const testError = new AppError('Test error', ErrorCode.NETWORK_ERROR)

    act(() => {
      result.current.setError(testError)
    })

    expect(result.current.error).toBe(testError)
    expect(result.current.hasError).toBe(true)
    expect(result.current.userMessage).toBe('Network error occurred. Please try again')
    expect(result.current.isRetryableError).toBe(true)
  })

  test('should set error from generic Error', () => {
    const { result } = renderHook(() => useErrorHandler())
    const testError = new Error('Generic error')

    act(() => {
      result.current.setError(testError)
    })

    expect(result.current.error).toBeInstanceOf(AppError)
    expect(result.current.hasError).toBe(true)
    expect(result.current.userMessage).toBe('Generic error')
    expect(result.current.isRetryableError).toBe(false)
  })

  test('should set error from string', () => {
    const { result } = renderHook(() => useErrorHandler())
    const testError = 'String error'

    act(() => {
      result.current.setError(testError)
    })

    expect(result.current.error).toBeInstanceOf(AppError)
    expect(result.current.hasError).toBe(true)
    expect(result.current.userMessage).toBe('Something went wrong. Please try again')
    expect(result.current.isRetryableError).toBe(false)
  })

  test('should clear error', () => {
    const { result } = renderHook(() => useErrorHandler())
    const testError = new AppError('Test error', ErrorCode.VALIDATION_ERROR)

    act(() => {
      result.current.setError(testError)
    })

    expect(result.current.hasError).toBe(true)

    act(() => {
      result.current.clearError()
    })

    expect(result.current.error).toBeNull()
    expect(result.current.hasError).toBe(false)
    expect(result.current.userMessage).toBe('')
    expect(result.current.isRetryableError).toBe(false)
  })

  test('should handle error with handleError method', () => {
    const { result } = renderHook(() => useErrorHandler())
    const testError = new Error('Handled error')

    act(() => {
      result.current.handleError(testError)
    })

    expect(result.current.hasError).toBe(true)
    expect(result.current.error?.message).toBe('Handled error')
  })

  test('should identify retryable errors correctly', () => {
    const { result } = renderHook(() => useErrorHandler())

    // Test retryable error
    act(() => {
      result.current.setError(new AppError('Network failed', ErrorCode.NETWORK_ERROR))
    })
    expect(result.current.isRetryableError).toBe(true)

    // Test non-retryable error
    act(() => {
      result.current.setError(new AppError('Validation failed', ErrorCode.VALIDATION_ERROR))
    })
    expect(result.current.isRetryableError).toBe(false)

    // Test timeout error (retryable)
    act(() => {
      result.current.setError(new AppError('Timeout', ErrorCode.TIMEOUT_ERROR))
    })
    expect(result.current.isRetryableError).toBe(true)

    // Test service unavailable (retryable)
    act(() => {
      result.current.setError(new AppError('Service down', ErrorCode.SERVICE_UNAVAILABLE))
    })
    expect(result.current.isRetryableError).toBe(true)
  })

  test('should call onError callback when provided', () => {
    const onError = vi.fn()
    const { result } = renderHook(() => useErrorHandler({ onError }))
    const testError = new AppError('Test error', ErrorCode.INTERNAL_ERROR)

    act(() => {
      result.current.setError(testError)
    })

    expect(onError).toHaveBeenCalledWith(testError)
  })

  test('should log errors when logErrors is true', () => {
    const consoleSpy = vi.spyOn(console, 'error')
    const { result } = renderHook(() => useErrorHandler({ logErrors: true }))
    const testError = new Error('Test error')

    act(() => {
      result.current.setError(testError)
    })

    expect(consoleSpy).toHaveBeenCalledWith(
      'Error handled by useErrorHandler:',
      expect.any(AppError)
    )
  })

  test('should not log errors when logErrors is false', () => {
    const consoleSpy = vi.spyOn(console, 'error')
    const { result } = renderHook(() => useErrorHandler({ logErrors: false }))
    const testError = new Error('Test error')

    act(() => {
      result.current.setError(testError)
    })

    expect(consoleSpy).not.toHaveBeenCalled()
  })

  test('should handle multiple error types in sequence', () => {
    const { result } = renderHook(() => useErrorHandler())

    // Set network error
    act(() => {
      result.current.setError(new AppError('Network error', ErrorCode.NETWORK_ERROR))
    })
    expect(result.current.isRetryableError).toBe(true)

    // Set validation error
    act(() => {
      result.current.setError(new AppError('Validation error', ErrorCode.VALIDATION_ERROR))
    })
    expect(result.current.isRetryableError).toBe(false)

    // Clear error
    act(() => {
      result.current.clearError()
    })
    expect(result.current.hasError).toBe(false)
  })

  test('should maintain stable function references', () => {
    const { result, rerender } = renderHook(() => useErrorHandler())

    const initialSetError = result.current.setError
    const initialClearError = result.current.clearError
    const initialHandleError = result.current.handleError

    rerender()

    expect(result.current.setError).toBe(initialSetError)
    expect(result.current.clearError).toBe(initialClearError)
    expect(result.current.handleError).toBe(initialHandleError)
  })
})