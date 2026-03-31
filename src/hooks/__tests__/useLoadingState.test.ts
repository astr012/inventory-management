/**
 * Unit tests for useLoadingState hook
 * Tests loading state management and global loading integration
 */

import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useLoadingState, useGlobalLoadingState, useMultiLoadingState } from '../useLoadingState'
import { globalLoadingManager } from '@/lib/utils/error'

// Mock global loading manager
vi.mock('@/lib/utils/error', async () => {
  const actual = await vi.importActual('@/lib/utils/error')
  return {
    ...actual,
    globalLoadingManager: {
      setLoading: vi.fn(),
      getState: vi.fn(() => ({ isLoading: false })),
      subscribe: vi.fn(() => vi.fn())
    }
  }
})

describe('useLoadingState', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test('should initialize with default loading state', () => {
    const { result } = renderHook(() => useLoadingState())

    expect(result.current.isLoading).toBe(false)
    expect(result.current.loadingMessage).toBeUndefined()
  })

  test('should initialize with custom initial loading state', () => {
    const { result } = renderHook(() => 
      useLoadingState({ 
        initialLoading: true, 
        loadingMessage: 'Initial loading...' 
      })
    )

    expect(result.current.isLoading).toBe(true)
    expect(result.current.loadingMessage).toBe('Initial loading...')
  })

  test('should set loading state', () => {
    const { result } = renderHook(() => useLoadingState())

    act(() => {
      result.current.setLoading(true, 'Loading data...')
    })

    expect(result.current.isLoading).toBe(true)
    expect(result.current.loadingMessage).toBe('Loading data...')

    act(() => {
      result.current.setLoading(false)
    })

    expect(result.current.isLoading).toBe(false)
    expect(result.current.loadingMessage).toBeUndefined()
  })

  test('should use startLoading and stopLoading methods', () => {
    const { result } = renderHook(() => useLoadingState())

    act(() => {
      result.current.startLoading('Starting...')
    })

    expect(result.current.isLoading).toBe(true)
    expect(result.current.loadingMessage).toBe('Starting...')

    act(() => {
      result.current.stopLoading()
    })

    expect(result.current.isLoading).toBe(false)
  })

  test('should execute operation with loading state', async () => {
    const { result } = renderHook(() => useLoadingState())
    const mockOperation = vi.fn().mockResolvedValue('success')

    let operationPromise: Promise<string>

    act(() => {
      operationPromise = result.current.withLoading(mockOperation, 'Processing...')
    })

    // Should be loading during operation
    expect(result.current.isLoading).toBe(true)
    expect(result.current.loadingMessage).toBe('Processing...')

    const result_value = await operationPromise!

    // Should not be loading after operation
    expect(result.current.isLoading).toBe(false)
    expect(result_value).toBe('success')
    expect(mockOperation).toHaveBeenCalled()
  })

  test('should handle operation errors and still clear loading state', async () => {
    const { result } = renderHook(() => useLoadingState())
    const mockOperation = vi.fn().mockRejectedValue(new Error('Operation failed'))

    let operationPromise: Promise<any>

    act(() => {
      operationPromise = result.current.withLoading(mockOperation, 'Processing...')
    })

    expect(result.current.isLoading).toBe(true)

    await expect(operationPromise!).rejects.toThrow('Operation failed')

    // Should not be loading after failed operation
    expect(result.current.isLoading).toBe(false)
  })

  test('should integrate with global loading manager', () => {
    const { result } = renderHook(() => 
      useLoadingState({ globalLoading: true })
    )

    act(() => {
      result.current.setLoading(true, 'Global loading...')
    })

    expect(globalLoadingManager.setLoading).toHaveBeenCalledWith(true, 'Global loading...')

    act(() => {
      result.current.setLoading(false)
    })

    expect(globalLoadingManager.setLoading).toHaveBeenCalledWith(false)
  })

  test('should not integrate with global loading manager when disabled', () => {
    const { result } = renderHook(() => 
      useLoadingState({ globalLoading: false })
    )

    act(() => {
      result.current.setLoading(true, 'Local loading...')
    })

    expect(globalLoadingManager.setLoading).not.toHaveBeenCalled()
  })

  test('should respect minimum loading time', async () => {
    const { result } = renderHook(() => 
      useLoadingState({ minLoadingTime: 1000 })
    )

    const mockOperation = vi.fn().mockResolvedValue('quick')

    let operationPromise: Promise<string>

    act(() => {
      operationPromise = result.current.withLoading(mockOperation, 'Quick operation...')
    })

    expect(result.current.isLoading).toBe(true)

    // Operation completes quickly
    await operationPromise!

    // Should still be loading due to minimum time
    expect(result.current.isLoading).toBe(true)

    // Fast-forward past minimum time
    act(() => {
      vi.advanceTimersByTime(1000)
    })

    // Now should be done loading
    expect(result.current.isLoading).toBe(false)
  })

  test('should handle minimum loading time when operation takes longer', async () => {
    const { result } = renderHook(() => 
      useLoadingState({ minLoadingTime: 500 })
    )

    const mockOperation = vi.fn().mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve('slow'), 1000))
    )

    let operationPromise: Promise<string>

    act(() => {
      operationPromise = result.current.withLoading(mockOperation, 'Slow operation...')
    })

    expect(result.current.isLoading).toBe(true)

    // Fast-forward past minimum time but not past operation time
    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(result.current.isLoading).toBe(true)

    // Complete the operation
    act(() => {
      vi.advanceTimersByTime(500)
    })

    await operationPromise!

    // Should be done loading immediately since minimum time was already met
    expect(result.current.isLoading).toBe(false)
  })
})

describe('useGlobalLoadingState', () => {
  test('should subscribe to global loading manager', () => {
    const mockUnsubscribe = vi.fn()
    const mockSubscribe = vi.mocked(globalLoadingManager.subscribe)
    mockSubscribe.mockReturnValue(mockUnsubscribe)

    const { unmount } = renderHook(() => useGlobalLoadingState())

    expect(mockSubscribe).toHaveBeenCalled()
    expect(globalLoadingManager.getState).toHaveBeenCalled()

    unmount()

    expect(mockUnsubscribe).toHaveBeenCalled()
  })

  test('should return current global loading state', () => {
    const mockState = { isLoading: true, operation: 'Global operation' }
    vi.mocked(globalLoadingManager.getState).mockReturnValue(mockState)

    const { result } = renderHook(() => useGlobalLoadingState())

    expect(result.current).toEqual(mockState)
  })
})

describe('useMultiLoadingState', () => {
  test('should initialize with empty loading states', () => {
    const { result } = renderHook(() => useMultiLoadingState())

    expect(result.current.loadingStates).toEqual({})
    expect(result.current.isAnyLoading).toBe(false)
  })

  test('should manage multiple loading states', () => {
    const { result } = renderHook(() => useMultiLoadingState())

    act(() => {
      result.current.setLoading('operation1', true)
    })

    expect(result.current.loadingStates).toEqual({ operation1: true })
    expect(result.current.isAnyLoading).toBe(true)

    act(() => {
      result.current.setLoading('operation2', true)
    })

    expect(result.current.loadingStates).toEqual({ 
      operation1: true, 
      operation2: true 
    })
    expect(result.current.isAnyLoading).toBe(true)

    act(() => {
      result.current.setLoading('operation1', false)
    })

    expect(result.current.loadingStates).toEqual({ 
      operation1: false, 
      operation2: true 
    })
    expect(result.current.isAnyLoading).toBe(true)

    act(() => {
      result.current.setLoading('operation2', false)
    })

    expect(result.current.loadingStates).toEqual({ 
      operation1: false, 
      operation2: false 
    })
    expect(result.current.isAnyLoading).toBe(false)
  })

  test('should execute operations with loading state', async () => {
    const { result } = renderHook(() => useMultiLoadingState())
    const mockOperation = vi.fn().mockResolvedValue('result')

    let operationPromise: Promise<string>

    act(() => {
      operationPromise = result.current.withLoading('test-op', mockOperation)
    })

    expect(result.current.loadingStates['test-op']).toBe(true)
    expect(result.current.isAnyLoading).toBe(true)

    const result_value = await operationPromise!

    expect(result.current.loadingStates['test-op']).toBe(false)
    expect(result.current.isAnyLoading).toBe(false)
    expect(result_value).toBe('result')
  })

  test('should handle operation errors', async () => {
    const { result } = renderHook(() => useMultiLoadingState())
    const mockOperation = vi.fn().mockRejectedValue(new Error('Failed'))

    let operationPromise: Promise<any>

    act(() => {
      operationPromise = result.current.withLoading('error-op', mockOperation)
    })

    expect(result.current.loadingStates['error-op']).toBe(true)

    await expect(operationPromise!).rejects.toThrow('Failed')

    expect(result.current.loadingStates['error-op']).toBe(false)
    expect(result.current.isAnyLoading).toBe(false)
  })
})