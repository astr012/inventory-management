/**
 * Central exports for custom React hooks
 */

export { useAssets } from './useAssets'
export { useCategories } from './useCategories'
export { useSearch } from './useSearch'
export { useAnalytics } from './useAnalytics'
export { useDebounce } from './useDebounce'
export { useLocalStorage } from './useLocalStorage'

// Error handling and loading hooks
export { useErrorHandler } from './useErrorHandler'
export { useRetry, useAutoRetry } from './useRetry'
export { useLoadingState, useGlobalLoadingState, useMultiLoadingState } from './useLoadingState'