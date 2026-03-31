/**
 * Custom hook for retry functionality
 * Provides automatic retry logic with exponential backoff
 */

import { useState, useCallback, useRef } from 'react'
import { withRetry, type RetryConfig, DEFAULT_RETRY_CONFIG } from '@/lib/utils/error'

export interface UseRetryOptions extends Partial<RetryConfig> {
  onRetry?: (attempt: number) => void
  onSuccess?: () => void
  onFailure?: (error: Error) => void
}

export interface UseRetryReturn {
  isRetrying: boolean
  retryCount: number
  canRetry: boolean
  retry: () => Promise<void>
  reset: () => void
}

export function useRetry<T>(
  operation: () => Promise<T>,
  options: UseRetryOptions = {}
): UseRetryReturn {
  const {
    maxAttempts = DEFAULT_RETRY_CONFIG.maxAttempts,
    onRetry,
    onSuccess,
    onFailure,
    ...retryConfig
  } = options

  const [isRetrying, setIsRetrying] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const operationRef = useRef(operation)
  
  // Update operation ref when it changes
  operationRef.current = operation

  const retry = useCallback(async () => {
    if (isRetrying || retryCount >= maxAttempts) {
      return
    }

    setIsRetrying(true)
    const currentAttempt = retryCount + 1
    setRetryCount(currentAttempt)

    try {
      onRetry?.(currentAttempt)
      
      await withRetry(operationRef.current, {
        ...retryConfig,
        maxAttempts: 1, // We handle attempts manually
      })
      
      onSuccess?.()
      setRetryCount(0) // Reset on success
    } catch (error) {
      onFailure?.(error as Error)
    } finally {
      setIsRetrying(false)
    }
  }, [isRetrying, retryCount, maxAttempts, onRetry, onSuccess, onFailure, retryConfig])

  const reset = useCallback(() => {
    setRetryCount(0)
    setIsRetrying(false)
  }, [])

  const canRetry = retryCount < maxAttempts && !isRetrying

  return {
    isRetrying,
    retryCount,
    canRetry,
    retry,
    reset,
  }
}

// Hook for automatic retry with exponential backoff
export function useAutoRetry<T>(
  operation: () => Promise<T>,
  options: UseRetryOptions & { autoRetry?: boolean } = {}
): UseRetryReturn & { execute: () => Promise<T | undefined> } {
  const { autoRetry = false, ...retryOptions } = options
  const retryHook = useRetry(operation, retryOptions)
  const [lastResult, setLastResult] = useState<T>()

  const execute = useCallback(async (): Promise<T | undefined> => {
    try {
      const result = await withRetry(operation, {
        maxAttempts: retryOptions.maxAttempts || DEFAULT_RETRY_CONFIG.maxAttempts,
        baseDelay: retryOptions.baseDelay || DEFAULT_RETRY_CONFIG.baseDelay,
        maxDelay: retryOptions.maxDelay || DEFAULT_RETRY_CONFIG.maxDelay,
        backoffMultiplier: retryOptions.backoffMultiplier || DEFAULT_RETRY_CONFIG.backoffMultiplier,
        retryableErrors: retryOptions.retryableErrors || DEFAULT_RETRY_CONFIG.retryableErrors,
      })
      
      setLastResult(result)
      retryOptions.onSuccess?.()
      return result
    } catch (error) {
      retryOptions.onFailure?.(error as Error)
      throw error
    }
  }, [operation, retryOptions])

  return {
    ...retryHook,
    execute,
  }
}