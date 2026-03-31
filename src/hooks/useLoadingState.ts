/**
 * Custom hook for managing loading states
 * Provides consistent loading state management across components
 */

import { useState, useCallback, useRef, useEffect } from 'react'
import { globalLoadingManager, type LoadingState } from '@/lib/utils/error'

export interface UseLoadingStateOptions {
  initialLoading?: boolean
  globalLoading?: boolean
  loadingMessage?: string
  minLoadingTime?: number // Minimum time to show loading (prevents flashing)
}

export interface UseLoadingStateReturn {
  isLoading: boolean
  loadingMessage: string | undefined
  setLoading: (loading: boolean, message?: string) => void
  withLoading: <T>(operation: () => Promise<T>, message?: string) => Promise<T>
  startLoading: (message?: string) => void
  stopLoading: () => void
}

export function useLoadingState(options: UseLoadingStateOptions = {}): UseLoadingStateReturn {
  const {
    initialLoading = false,
    globalLoading = false,
    loadingMessage: defaultMessage,
    minLoadingTime = 0
  } = options

  const [isLoading, setIsLoadingState] = useState(initialLoading)
  const [loadingMessage, setLoadingMessage] = useState<string | undefined>(defaultMessage)
  const loadingStartTime = useRef<number | null>(null)
  const loadingTimeout = useRef<NodeJS.Timeout | null>(null)

  const setLoading = useCallback(async (loading: boolean, message?: string) => {
    if (loading) {
      loadingStartTime.current = Date.now()
      setIsLoadingState(true)
      setLoadingMessage(message || defaultMessage)
      
      if (globalLoading) {
        globalLoadingManager.setLoading(true, message || defaultMessage)
      }
    } else {
      const stopLoading = () => {
        setIsLoadingState(false)
        setLoadingMessage(undefined)
        loadingStartTime.current = null
        
        if (globalLoading) {
          globalLoadingManager.setLoading(false)
        }
      }

      // Ensure minimum loading time if specified
      if (minLoadingTime > 0 && loadingStartTime.current) {
        const elapsedTime = Date.now() - loadingStartTime.current
        const remainingTime = minLoadingTime - elapsedTime

        if (remainingTime > 0) {
          loadingTimeout.current = setTimeout(stopLoading, remainingTime)
        } else {
          stopLoading()
        }
      } else {
        stopLoading()
      }
    }
  }, [defaultMessage, globalLoading, minLoadingTime])

  const withLoading = useCallback(async <T>(
    operation: () => Promise<T>,
    message?: string
  ): Promise<T> => {
    setLoading(true, message)
    try {
      const result = await operation()
      return result
    } finally {
      setLoading(false)
    }
  }, [setLoading])

  const startLoading = useCallback((message?: string) => {
    setLoading(true, message)
  }, [setLoading])

  const stopLoading = useCallback(() => {
    setLoading(false)
  }, [setLoading])

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (loadingTimeout.current) {
        clearTimeout(loadingTimeout.current)
      }
    }
  }, [])

  return {
    isLoading,
    loadingMessage,
    setLoading,
    withLoading,
    startLoading,
    stopLoading,
  }
}

// Hook for global loading state subscription
export function useGlobalLoadingState(): LoadingState {
  const [loadingState, setLoadingState] = useState<LoadingState>({ isLoading: false })

  useEffect(() => {
    const unsubscribe = globalLoadingManager.subscribe(setLoadingState)
    setLoadingState(globalLoadingManager.getState())
    return unsubscribe
  }, [])

  return loadingState
}

// Hook for managing multiple loading operations
export interface UseMultiLoadingStateReturn {
  loadingStates: Record<string, boolean>
  isAnyLoading: boolean
  setLoading: (key: string, loading: boolean) => void
  withLoading: <T>(key: string, operation: () => Promise<T>) => Promise<T>
}

export function useMultiLoadingState(): UseMultiLoadingStateReturn {
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({})

  const setLoading = useCallback((key: string, loading: boolean) => {
    setLoadingStates(prev => ({
      ...prev,
      [key]: loading
    }))
  }, [])

  const withLoading = useCallback(async <T>(
    key: string,
    operation: () => Promise<T>
  ): Promise<T> => {
    setLoading(key, true)
    try {
      const result = await operation()
      return result
    } finally {
      setLoading(key, false)
    }
  }, [setLoading])

  const isAnyLoading = Object.values(loadingStates).some(Boolean)

  return {
    loadingStates,
    isAnyLoading,
    setLoading,
    withLoading,
  }
}