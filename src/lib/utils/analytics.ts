import { Asset, Category, StockStatus } from '../../types/database'
import { AnalyticsOverview, CategoryBreakdown } from '../../types/api'
import { calculatePercentageChange } from './format'

/**
 * Calculate analytics overview from assets data
 */
export function calculateAnalyticsOverview(assets: Asset[]): AnalyticsOverview {
  const totalAssets = assets.length
  const totalValue = assets.reduce((sum, asset) => sum + (asset.price * asset.stock), 0)
  const lowStockCount = assets.filter(asset => asset.status === StockStatus.LOW).length
  const criticalStockCount = assets.filter(asset => asset.status === StockStatus.CRITICAL).length
  
  const totalStock = assets.reduce((sum, asset) => sum + asset.stock, 0)
  const averageStockLevel = totalAssets > 0 ? totalStock / totalAssets : 0
  
  // Calculate recent activity (placeholder - would come from audit logs in real implementation)
  const recentActivity = {
    assetsAdded: 0, // Would be calculated from creation dates
    stockAdjustments: 0, // Would be calculated from audit trail
    period: '7 days',
  }
  
  return {
    totalAssets,
    totalValue,
    lowStockCount,
    criticalStockCount,
    totalCategories: 0, // Will be set separately
    averageStockLevel,
    recentActivity,
  }
}

/**
 * Calculate category breakdown analytics
 */
export function calculateCategoryBreakdown(
  assets: Asset[],
  categories: Category[]
): CategoryBreakdown[] {
  const categoryMap = new Map(categories.map(cat => [cat.id, cat]))
  const breakdown = new Map<string, CategoryBreakdown>()
  
  // Initialize breakdown for all categories
  categories.forEach(category => {
    breakdown.set(category.id, {
      categoryId: category.id,
      categoryName: category.name,
      assetCount: 0,
      totalValue: 0,
      averageStock: 0,
    })
  })
  
  // Calculate metrics for each category
  assets.forEach(asset => {
    const existing = breakdown.get(asset.categoryId)
    if (existing) {
      existing.assetCount += 1
      existing.totalValue += asset.price * asset.stock
    }
  })
  
  // Calculate average stock levels
  breakdown.forEach((data, categoryId) => {
    const categoryAssets = assets.filter(asset => asset.categoryId === categoryId)
    const totalStock = categoryAssets.reduce((sum, asset) => sum + asset.stock, 0)
    data.averageStock = data.assetCount > 0 ? totalStock / data.assetCount : 0
  })
  
  return Array.from(breakdown.values()).sort((a, b) => b.totalValue - a.totalValue)
}

/**
 * Calculate stock trends over time (placeholder implementation)
 */
export function calculateStockTrends(assets: Asset[], days: number = 30) {
  // This would typically query historical data from the database
  // For now, return placeholder data structure
  const trends = []
  const today = new Date()
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    
    trends.push({
      date: date.toISOString().split('T')[0],
      totalStock: assets.reduce((sum, asset) => sum + asset.stock, 0),
      lowStockCount: assets.filter(asset => asset.status === 'LOW').length,
      criticalStockCount: assets.filter(asset => asset.status === 'CRITICAL').length,
    })
  }
  
  return trends
}

/**
 * Calculate inventory turnover rate
 */
export function calculateTurnoverRate(
  currentStock: number,
  averageUsage: number
): number {
  if (currentStock === 0) return 0
  return averageUsage / currentStock
}

/**
 * Calculate inventory value distribution
 */
export function calculateValueDistribution(assets: Asset[]) {
  const totalValue = assets.reduce((sum, asset) => sum + (asset.price * asset.stock), 0)
  
  return assets.map(asset => ({
    assetId: asset.id,
    assetName: asset.name,
    value: asset.price * asset.stock,
    percentage: totalValue > 0 ? ((asset.price * asset.stock) / totalValue) * 100 : 0,
  })).sort((a, b) => b.value - a.value)
}

/**
 * Identify assets requiring attention (low stock, high value, etc.)
 */
export function identifyAssetsRequiringAttention(assets: Asset[]) {
  const attention = {
    lowStock: assets.filter(asset => asset.status === 'LOW'),
    criticalStock: assets.filter(asset => asset.status === 'CRITICAL'),
    highValue: assets
      .filter(asset => asset.price * asset.stock > 10000)
      .sort((a, b) => (b.price * b.stock) - (a.price * a.stock)),
    recentlyAdded: assets
      .filter(asset => {
        const daysSinceCreated = (Date.now() - asset.createdAt.getTime()) / (1000 * 60 * 60 * 24)
        return daysSinceCreated <= 7
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
  }
  
  return attention
}

/**
 * Generate inventory health score (0-100)
 */
export function calculateInventoryHealthScore(assets: Asset[]): number {
  if (assets.length === 0) return 100
  
  const optimalCount = assets.filter(asset => asset.status === StockStatus.OPTIMAL).length
  const lowCount = assets.filter(asset => asset.status === StockStatus.LOW).length
  const criticalCount = assets.filter(asset => asset.status === StockStatus.CRITICAL).length
  
  // Weight the scores: optimal = 100%, low = 60%, critical = 20%
  const totalScore = (optimalCount * 100) + (lowCount * 60) + (criticalCount * 20)
  const maxPossibleScore = assets.length * 100
  
  return Math.round((totalScore / maxPossibleScore) * 100)
}

/**
 * Calculate real-time metrics for dashboard
 */
export function calculateRealTimeMetrics(assets: Asset[], categories: Category[]) {
  const totalAssets = assets.length
  const totalValue = assets.reduce((sum, asset) => sum + (asset.price * asset.stock), 0)
  const lowStockCount = assets.filter(asset => asset.status === StockStatus.LOW).length
  const criticalStockCount = assets.filter(asset => asset.status === StockStatus.CRITICAL).length
  const totalCategories = categories.length
  
  const totalStock = assets.reduce((sum, asset) => sum + asset.stock, 0)
  const averageStockLevel = totalAssets > 0 ? totalStock / totalAssets : 0
  
  const healthScore = calculateInventoryHealthScore(assets)
  
  return {
    totalAssets,
    totalValue,
    lowStockCount,
    criticalStockCount,
    totalCategories,
    averageStockLevel,
    healthScore,
    totalStock,
  }
}

/**
 * Update analytics with real-time data
 */
export function updateAnalyticsWithRealTimeData(
  currentOverview: AnalyticsOverview,
  assets: Asset[],
  categories: Category[]
): AnalyticsOverview {
  const realTimeMetrics = calculateRealTimeMetrics(assets, categories)
  
  return {
    ...currentOverview,
    totalAssets: realTimeMetrics.totalAssets,
    totalValue: realTimeMetrics.totalValue,
    lowStockCount: realTimeMetrics.lowStockCount,
    criticalStockCount: realTimeMetrics.criticalStockCount,
    totalCategories: realTimeMetrics.totalCategories,
    averageStockLevel: realTimeMetrics.averageStockLevel,
  }
}