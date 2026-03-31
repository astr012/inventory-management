/**
 * Custom hook for centralized error handling
 * Provides error state management and user-friendly error display
 */

import { useState, useCallback } from 'react'
import { AppError, ErrorCode, getUserFriendlyMessage, convertToAppError } from '@/lib/utils/error'

export interface UseErrorHandlerOptions {
  showToast?: boolean
  logErrors?: boolean
  onError?: (error: AppError) => void
}

export interface UseErrorHandlerReturn {
  error: AppError | null
  hasError: boolean
  userMessage: string
  setError: (error: unknown) => void
  clearError: () => void
  handleError: (error: unknown) => void
  isRetryableError: boolean
}

export function useErrorHandler(options: UseErrorHandlerOptions = {}): UseErrorHandlerReturn {
  const { showToast = false, logErrors = true, onError } = options
  const [error, setErrorState] = useState<AppError | null>(null)

  const setError = useCallback((error: unknown) => {
    const appError = convertToAppError(error)
    setErrorState(appError)

    if (logErrors) {
      console.error('Error handled by useErrorHandler:', appError)
    }

    if (onError) {
      onError(appError)
    }

    // Log error for debugging
    if (logErrors) {
      console.error('Error handled:', appError)
    }
  }, [logErrors, onError])

  const clearError = useCallback(() => {
    setErrorState(null)
  }, [])

  const handleError = useCallback((error: unknown) => {
    setError(error)
  }, [setError])

  const isRetryableError = error ? [
    ErrorCode.NETWORK_ERROR,
    ErrorCode.CONNECTION_ERROR,
    ErrorCode.TIMEOUT_ERROR,
    ErrorCode.SERVICE_UNAVAILABLE,
  ].includes(error.code) : false

  const userMessage = error ? getUserFriendlyMessage(error) : ''

  return {
    error,
    hasError: !!error,
    userMessage,
    setError,
    clearError,
    handleError,
    isRetryableError,
  }
}