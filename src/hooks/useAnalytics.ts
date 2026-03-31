/**
 * Custom hook for analytics data management
 * Provides analytics calculations and state management
 */

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Asset, Category, AnalyticsOverview, ApiResponse } from '@/types'
import { API_ENDPOINTS } from '@/lib/constants'
import { calculateAnalyticsOverview, calculateCategoryBreakdown } from '@/lib/utils/analytics'

export interface UseAnalyticsOptions {
  assets?: Asset[]
  categories?: Category[]
  autoRefresh?: boolean
  refreshInterval?: number
}

export interface UseAnalyticsReturn {
  overview: AnalyticsOverview | null
  categoryBreakdown: any[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  localOverview: AnalyticsOverview | null
}

export function useAnalytics(options: UseAnalyticsOptions = {}): UseAnalyticsReturn {
  const { 
    assets = [], 
    categories = [], 
    autoRefresh = false, 
    refreshInterval = 30000 
  } = options
  
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null)
  const [categoryBreakdown, setCategoryBreakdown] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Calculate analytics from local data when available
  const localOverview = useMemo(() => {
    if (assets.length === 0) return null
    
    const calculated = calculateAnalyticsOverview(assets)
    calculated.totalCategories = categories.length
    
    return calculated
  }, [assets, categories])

  const localCategoryBreakdown = useMemo(() => {
    if (assets.length === 0 || categories.length === 0) return []
    
    return calculateCategoryBreakdown(assets, categories)
  }, [assets, categories])

  const fetchAnalytics = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`${API_ENDPOINTS.ANALYTICS}/overview`)
      
      if (!response.ok) {
        throw new Error(`Failed to fetch analytics: ${response.statusText}`)
      }
      
      const result: ApiResponse<any> = await response.json()
      
      if (result.success && result.data) {
        setOverview(result.data.overview)
        setCategoryBreakdown(result.data.categoryBreakdown || [])
      } else {
        throw new Error(result.error || 'Failed to fetch analytics')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
      setError(errorMessage)
      console.error('Error fetching analytics:', err)
      
      // Fallback to local calculations if API fails
      if (localOverview) {
        setOverview(localOverview)
        setCategoryBreakdown(localCategoryBreakdown)
      }
    } finally {
      setLoading(false)
    }
  }, [localOverview, localCategoryBreakdown])

  const refetch = useCallback(async () => {
    await fetchAnalytics()
  }, [fetchAnalytics])

  // Auto-refresh functionality
  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      const interval = setInterval(fetchAnalytics, refreshInterval)
      return () => clearInterval(interval)
    }
  }, [autoRefresh, refreshInterval, fetchAnalytics])

  // Initial fetch
  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  return {
    overview: overview || localOverview,
    categoryBreakdown: categoryBreakdown.length > 0 ? categoryBreakdown : localCategoryBreakdown,
    loading,
    error,
    refetch,
    localOverview,
  }
}