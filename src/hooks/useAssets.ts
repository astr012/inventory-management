/**
 * Custom hook for asset management operations
 * Provides CRUD operations and state management for assets
 */

import { useState, useEffect, useCallback } from 'react'
import { Asset, CreateAssetInput, UpdateAssetInput, ApiResponse } from '@/types'
import { API_ENDPOINTS } from '@/lib/constants'
import { apiClient, handleApiResponse } from '@/lib/utils/api-client'
import { useErrorHandler } from './useErrorHandler'
import { useLoadingState } from './useLoadingState'

export interface UseAssetsOptions {
  initialFetch?: boolean
  categoryId?: string
  search?: string
}

export interface UseAssetsReturn {
  assets: Asset[]
  loading: boolean
  error: string | null
  createAsset: (data: CreateAssetInput) => Promise<Asset>
  updateAsset: (id: string, data: UpdateAssetInput) => Promise<Asset>
  deleteAsset: (id: string) => Promise<void>
  updateStock: (id: string, stock: number) => Promise<Asset>
  refetch: () => Promise<void>
  clearError: () => void
  retry: () => Promise<void>
}

export function useAssets(options: UseAssetsOptions = {}): UseAssetsReturn {
  const { initialFetch = true, categoryId, search } = options
  
  const [assets, setAssets] = useState<Asset[]>([])
  const { error, userMessage, clearError, handleError } = useErrorHandler()
  const { isLoading, withLoading } = useLoadingState()

  const fetchAssets = useCallback(async () => {
    const params = new URLSearchParams()
    if (categoryId) params.append('categoryId', categoryId)
    if (search) params.append('search', search)
    
    const url = `${API_ENDPOINTS.ASSETS}?${params.toString()}`
    
    try {
      const response = await apiClient.get<Asset[]>(url, {
        loadingMessage: 'Loading assets...'
      })
      const data = await handleApiResponse(response, 'fetch assets')
      setAssets(data)
    } catch (err) {
      handleError(err)
    }
  }, [categoryId, search, handleError])

  const createAsset = useCallback(async (data: CreateAssetInput): Promise<Asset> => {
    return withLoading(async () => {
      try {
        const response = await apiClient.post<Asset>(API_ENDPOINTS.ASSETS, data, {
          loadingMessage: 'Creating asset...'
        })
        const asset = await handleApiResponse(response, 'create asset')
        setAssets(prev => [...prev, asset])
        return asset
      } catch (err) {
        handleError(err)
        throw err
      }
    }, 'Creating asset...')
  }, [withLoading, handleError])

  const updateAsset = useCallback(async (id: string, data: UpdateAssetInput): Promise<Asset> => {
    return withLoading(async () => {
      try {
        const response = await apiClient.put<Asset>(`${API_ENDPOINTS.ASSETS}/${id}`, data, {
          loadingMessage: 'Updating asset...'
        })
        const asset = await handleApiResponse(response, 'update asset')
        setAssets(prev => prev.map(a => a.id === id ? asset : a))
        return asset
      } catch (err) {
        handleError(err)
        throw err
      }
    }, 'Updating asset...')
  }, [withLoading, handleError])

  const deleteAsset = useCallback(async (id: string): Promise<void> => {
    return withLoading(async () => {
      try {
        const response = await apiClient.delete(`${API_ENDPOINTS.ASSETS}/${id}`, {
          loadingMessage: 'Deleting asset...'
        })
        await handleApiResponse(response, 'delete asset')
        setAssets(prev => prev.filter(a => a.id !== id))
      } catch (err) {
        handleError(err)
        throw err
      }
    }, 'Deleting asset...')
  }, [withLoading, handleError])

  const updateStock = useCallback(async (id: string, stock: number): Promise<Asset> => {
    return withLoading(async () => {
      try {
        const response = await apiClient.patch<Asset>(`${API_ENDPOINTS.ASSETS}/${id}/stock`, { stock }, {
          loadingMessage: 'Updating stock...'
        })
        const asset = await handleApiResponse(response, 'update stock')
        setAssets(prev => prev.map(a => a.id === id ? asset : a))
        return asset
      } catch (err) {
        handleError(err)
        throw err
      }
    }, 'Updating stock...')
  }, [withLoading, handleError])

  const refetch = useCallback(async () => {
    clearError()
    await withLoading(fetchAssets, 'Refreshing assets...')
  }, [fetchAssets, clearError, withLoading])

  const retry = useCallback(async () => {
    await refetch()
  }, [refetch])

  useEffect(() => {
    if (initialFetch) {
      withLoading(fetchAssets, 'Loading assets...')
    }
  }, [fetchAssets, initialFetch, withLoading])

  return {
    assets,
    loading: isLoading,
    error: userMessage,
    createAsset,
    updateAsset,
    deleteAsset,
    updateStock,
    refetch,
    clearError,
    retry,
  }
}