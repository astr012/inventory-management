/**
 * Custom hook for search and filtering functionality
 * Provides search state management and filtering logic
 */

import { useState, useMemo, useCallback } from 'react'
import { Asset } from '@/types'
import { searchAssets, filterAssetsByCategory, filterAssetsByStatus, sortAssets } from '@/lib/utils/search'

export interface UseSearchOptions {
  assets: Asset[]
  initialQuery?: string
  initialCategory?: string
}

export interface UseSearchReturn {
  searchQuery: string
  setSearchQuery: (query: string) => void
  selectedCategory: string
  setSelectedCategory: (categoryId: string) => void
  selectedStatuses: string[]
  setSelectedStatuses: (statuses: string[]) => void
  sortBy: keyof Asset
  setSortBy: (field: keyof Asset) => void
  sortDirection: 'asc' | 'desc'
  setSortDirection: (direction: 'asc' | 'desc') => void
  filteredAssets: Asset[]
  clearFilters: () => void
  hasActiveFilters: boolean
}

export function useSearch(options: UseSearchOptions): UseSearchReturn {
  const { assets, initialQuery = '', initialCategory = '' } = options
  
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [selectedCategory, setSelectedCategory] = useState(initialCategory)
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<keyof Asset>('name')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')

  const filteredAssets = useMemo(() => {
    let result = [...assets]

    // Apply search filter
    if (searchQuery.trim()) {
      result = searchAssets(result, searchQuery)
    }

    // Apply category filter
    if (selectedCategory && selectedCategory !== 'all') {
      result = filterAssetsByCategory(result, selectedCategory)
    }

    // Apply status filter
    if (selectedStatuses.length > 0) {
      result = filterAssetsByStatus(result, selectedStatuses)
    }

    // Apply sorting
    result = sortAssets(result, sortBy, sortDirection)

    return result
  }, [assets, searchQuery, selectedCategory, selectedStatuses, sortBy, sortDirection])

  const clearFilters = useCallback(() => {
    setSearchQuery('')
    setSelectedCategory('')
    setSelectedStatuses([])
    setSortBy('name')
    setSortDirection('asc')
  }, [])

  const hasActiveFilters = useMemo(() => {
    return (
      searchQuery.trim() !== '' ||
      (selectedCategory !== '' && selectedCategory !== 'all') ||
      selectedStatuses.length > 0
    )
  }, [searchQuery, selectedCategory, selectedStatuses])

  return {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedStatuses,
    setSelectedStatuses,
    sortBy,
    setSortBy,
    sortDirection,
    setSortDirection,
    filteredAssets,
    clearFilters,
    hasActiveFilters,
  }
}