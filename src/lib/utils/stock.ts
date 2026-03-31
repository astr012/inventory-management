import { StockStatus } from '../../types/database'

/**
 * Calculate stock status based on current stock and minimum threshold
 * Enhanced logic for more accurate status determination
 */
export function calculateStockStatus(currentStock: number, minStock: number): StockStatus {
  // Critical: No stock available
  if (currentStock === 0) {
    return StockStatus.CRITICAL
  }
  
  // Critical: Stock is 50% or less of minimum threshold
  const criticalThreshold = minStock * 0.5
  if (currentStock <= criticalThreshold) {
    return StockStatus.CRITICAL
  }
  
  // Low: Stock is at or below minimum threshold but above critical
  if (currentStock <= minStock) {
    return StockStatus.LOW
  }
  
  // Optimal: Stock is above minimum threshold
  return StockStatus.OPTIMAL
}

/**
 * Get stock status configuration for UI display
 */
export function getStockStatusConfig(status: StockStatus) {
  const configs = {
    [StockStatus.OPTIMAL]: {
      label: 'Optimal',
      color: 'green',
      bgColor: 'bg-green-100',
      textColor: 'text-green-800',
      borderColor: 'border-green-200',
    },
    [StockStatus.LOW]: {
      label: 'Low Stock',
      color: 'yellow',
      bgColor: 'bg-yellow-100',
      textColor: 'text-yellow-800',
      borderColor: 'border-yellow-200',
    },
    [StockStatus.CRITICAL]: {
      label: 'Critical',
      color: 'red',
      bgColor: 'bg-red-100',
      textColor: 'text-red-800',
      borderColor: 'border-red-200',
    },
  }
  
  return configs[status]
}

/**
 * Calculate stock level percentage (current stock / optimal stock)
 */
export function calculateStockPercentage(currentStock: number, minStock: number): number {
  if (minStock === 0) return 100
  
  // Consider optimal stock as 2x minimum stock for percentage calculation
  const optimalStock = minStock * 2
  const percentage = (currentStock / optimalStock) * 100
  
  return Math.min(percentage, 100)
}

/**
 * Determine if stock adjustment is significant (>10% change)
 */
export function isSignificantStockChange(oldStock: number, newStock: number): boolean {
  if (oldStock === 0) return newStock > 0
  
  const changePercentage = Math.abs((newStock - oldStock) / oldStock) * 100
  return changePercentage >= 10
}

/**
 * Calculate recommended reorder quantity based on usage patterns
 */
export function calculateReorderQuantity(
  currentStock: number,
  minStock: number,
  averageUsage: number = 0
): number {
  // Simple reorder calculation: bring stock to 3x minimum or cover 30 days of usage
  const baseReorder = Math.max(minStock * 3 - currentStock, 0)
  const usageBasedReorder = Math.max(averageUsage * 30 - currentStock, 0)
  
  return Math.max(baseReorder, usageBasedReorder)
}

/**
 * Validate stock adjustment input
 */
export function validateStockAdjustment(
  currentStock: number,
  adjustment: number,
  allowNegative: boolean = false
): { isValid: boolean; error?: string } {
  const newStock = currentStock + adjustment
  
  if (!allowNegative && newStock < 0) {
    return {
      isValid: false,
      error: 'Stock cannot be negative',
    }
  }
  
  if (Math.abs(adjustment) > 10000) {
    return {
      isValid: false,
      error: 'Stock adjustment too large',
    }
  }
  
  return { isValid: true }
}