import { Asset, Category } from '../../types/database'

/**
 * Search assets by name or SKU
 */
export function searchAssets(assets: Asset[], query: string): Asset[] {
  if (!query.trim()) return assets
  
  const searchTerm = query.toLowerCase().trim()
  
  return assets.filter(asset => 
    asset.name.toLowerCase().includes(searchTerm) ||
    asset.sku.toLowerCase().includes(searchTerm)
  )
}

/**
 * Filter assets by category
 */
export function filterAssetsByCategory(assets: Asset[], categoryId: string): Asset[] {
  if (!categoryId || categoryId === 'all') return assets
  
  return assets.filter(asset => asset.categoryId === categoryId)
}

/**
 * Filter assets by stock status
 */
export function filterAssetsByStatus(assets: Asset[], statuses: string[]): Asset[] {
  if (!statuses.length) return assets
  
  return assets.filter(asset => statuses.includes(asset.status))
}

/**
 * Sort assets by specified field and direction
 */
export function sortAssets(
  assets: Asset[],
  sortBy: keyof Asset,
  direction: 'asc' | 'desc' = 'asc'
): Asset[] {
  return [...assets].sort((a, b) => {
    const aValue = a[sortBy]
    const bValue = b[sortBy]
    
    // Handle different data types
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      const comparison = aValue.localeCompare(bValue)
      return direction === 'asc' ? comparison : -comparison
    }
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      const comparison = aValue - bValue
      return direction === 'asc' ? comparison : -comparison
    }
    
    if (aValue instanceof Date && bValue instanceof Date) {
      const comparison = aValue.getTime() - bValue.getTime()
      return direction === 'asc' ? comparison : -comparison
    }
    
    // Fallback to string comparison
    const comparison = String(aValue).localeCompare(String(bValue))
    return direction === 'asc' ? comparison : -comparison
  })
}

/**
 * Debounce function for search input
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func(...args), delay)
  }
}

/**
 * Highlight search terms in text
 */
export function highlightSearchTerm(text: string, searchTerm: string): string {
  if (!searchTerm.trim()) return text
  
  const regex = new RegExp(`(${searchTerm})`, 'gi')
  return text.replace(regex, '<mark>$1</mark>')
}

/**
 * Get search suggestions based on existing assets
 */
export function getSearchSuggestions(
  assets: Asset[],
  categories: Category[],
  query: string,
  limit: number = 5
): string[] {
  if (!query.trim()) return []
  
  const searchTerm = query.toLowerCase()
  const suggestions = new Set<string>()
  
  // Add matching asset names
  assets.forEach(asset => {
    if (asset.name.toLowerCase().includes(searchTerm)) {
      suggestions.add(asset.name)
    }
  })
  
  // Add matching SKUs
  assets.forEach(asset => {
    if (asset.sku.toLowerCase().includes(searchTerm)) {
      suggestions.add(asset.sku)
    }
  })
  
  // Add matching category names
  categories.forEach(category => {
    if (category.name.toLowerCase().includes(searchTerm)) {
      suggestions.add(category.name)
    }
  })
  
  return Array.from(suggestions).slice(0, limit)
}

/**
 * Create search index for faster searching
 */
export function createSearchIndex(assets: Asset[]): Map<string, Asset[]> {
  const index = new Map<string, Asset[]>()
  
  assets.forEach(asset => {
    // Index by name words
    const nameWords = asset.name.toLowerCase().split(/\s+/)
    nameWords.forEach(word => {
      if (word.length > 2) {
        const existing = index.get(word) || []
        existing.push(asset)
        index.set(word, existing)
      }
    })
    
    // Index by SKU
    const sku = asset.sku.toLowerCase()
    const existing = index.get(sku) || []
    existing.push(asset)
    index.set(sku, existing)
  })
  
  return index
}