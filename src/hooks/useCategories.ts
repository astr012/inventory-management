/**
 * Custom hook for category management operations
 * Provides CRUD operations and state management for categories
 */

import { useState, useEffect, useCallback } from 'react'
import { Category, CreateCategoryInput, UpdateCategoryInput, ApiResponse } from '@/types'
import { API_ENDPOINTS } from '@/lib/constants'

export interface UseCategoriesOptions {
  initialFetch?: boolean
}

export interface UseCategoriesReturn {
  categories: Category[]
  loading: boolean
  error: string | null
  createCategory: (data: CreateCategoryInput) => Promise<Category>
  updateCategory: (id: string, data: UpdateCategoryInput) => Promise<Category>
  deleteCategory: (id: string) => Promise<void>
  refetch: () => Promise<void>
}

export function useCategories(options: UseCategoriesOptions = {}): UseCategoriesReturn {
  const { initialFetch = true } = options
  
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(API_ENDPOINTS.CATEGORIES)
      
      if (!response.ok) {
        throw new Error(`Failed to fetch categories: ${response.statusText}`)
      }
      
      const result: ApiResponse<Category[]> = await response.json()
      
      if (result.success && result.data) {
        setCategories(result.data)
      } else {
        throw new Error(result.error || 'Failed to fetch categories')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
      setError(errorMessage)
      console.error('Error fetching categories:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const createCategory = useCallback(async (data: CreateCategoryInput): Promise<Category> => {
    setError(null)
    
    try {
      const response = await fetch(API_ENDPOINTS.CATEGORIES, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      
      if (!response.ok) {
        throw new Error(`Failed to create category: ${response.statusText}`)
      }
      
      const result: ApiResponse<Category> = await response.json()
      
      if (result.success && result.data) {
        setCategories(prev => [...prev, result.data!])
        return result.data
      } else {
        throw new Error(result.error || 'Failed to create category')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
      setError(errorMessage)
      throw err
    }
  }, [])

  const updateCategory = useCallback(async (id: string, data: UpdateCategoryInput): Promise<Category> => {
    setError(null)
    
    try {
      const response = await fetch(`${API_ENDPOINTS.CATEGORIES}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      
      if (!response.ok) {
        throw new Error(`Failed to update category: ${response.statusText}`)
      }
      
      const result: ApiResponse<Category> = await response.json()
      
      if (result.success && result.data) {
        setCategories(prev => prev.map(category => 
          category.id === id ? result.data! : category
        ))
        return result.data
      } else {
        throw new Error(result.error || 'Failed to update category')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
      setError(errorMessage)
      throw err
    }
  }, [])

  const deleteCategory = useCallback(async (id: string): Promise<void> => {
    setError(null)
    
    try {
      const response = await fetch(`${API_ENDPOINTS.CATEGORIES}/${id}`, {
        method: 'DELETE',
      })
      
      if (!response.ok) {
        throw new Error(`Failed to delete category: ${response.statusText}`)
      }
      
      setCategories(prev => prev.filter(category => category.id !== id))
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
      setError(errorMessage)
      throw err
    }
  }, [])

  const refetch = useCallback(async () => {
    await fetchCategories()
  }, [fetchCategories])

  useEffect(() => {
    if (initialFetch) {
      fetchCategories()
    }
  }, [fetchCategories, initialFetch])

  return {
    categories,
    loading,
    error,
    createCategory,
    updateCategory,
    deleteCategory,
    refetch,
  }
}