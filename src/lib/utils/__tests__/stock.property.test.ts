/**
 * Property-based tests for stock management functionality
 * Feature: inventory-management-system
 */

import { describe, test, expect } from 'vitest';
import fc from 'fast-check';
import { 
  calculateStockStatus,
  validateStockAdjustment,
  calculateStockPercentage,
  isSignificantStockChange,
  calculateReorderQuantity
} from '../stock';
import { StockStatus } from '@/types/database';

// Test data generators
const stockArbitrary = fc.integer({ min: 0, max: 10000 });
const minStockArbitrary = fc.integer({ min: 1, max: 1000 });
const adjustmentArbitrary = fc.integer({ min: -10000, max: 10000 });
const positiveStockArbitrary = fc.integer({ min: 1, max: 10000 });
const usageArbitrary = fc.integer({ min: 0, max: 100 });

describe('Stock Management - Property Tests', () => {
  test('Property 7: Status Calculation Accuracy - For any asset with stock level below its minimum threshold, the system should automatically set the status to "low" or "critical" based on the severity', () => {
    fc.assert(
      fc.property(
        stockArbitrary,
        minStockArbitrary,
        (currentStock, minStock) => {
          const status = calculateStockStatus(currentStock, minStock);
          const criticalThreshold = minStock * 0.5;
          
          // Verify status calculation logic
          if (currentStock === 0) {
            expect(status).toBe(StockStatus.CRITICAL);
          } else if (currentStock <= criticalThreshold) {
            expect(status).toBe(StockStatus.CRITICAL);
          } else if (currentStock <= minStock) {
            expect(status).toBe(StockStatus.LOW);
          } else {
            expect(status).toBe(StockStatus.OPTIMAL);
          }
          
          // Verify status is one of the valid enum values
          expect(Object.values(StockStatus)).toContain(status);
          
          // Test consistency: same inputs should always produce same output
          const status2 = calculateStockStatus(currentStock, minStock);
          expect(status).toBe(status2);
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property 8: Stock Validation - For any stock adjustment input that is negative, the system should reject the input and maintain the current stock level', () => {
    fc.assert(
      fc.property(
        stockArbitrary,
        adjustmentArbitrary,
        (currentStock, adjustment) => {
          const validation = validateStockAdjustment(currentStock, adjustment, false);
          const newStock = currentStock + adjustment;
          
          // If new stock would be negative, validation should fail
          if (newStock < 0) {
            expect(validation.isValid).toBe(false);
            expect(validation.error).toBeDefined();
            expect(validation.error).toContain('negative');
          }
          
          // If adjustment is too large, validation should fail
          if (Math.abs(adjustment) > 10000) {
            expect(validation.isValid).toBe(false);
            expect(validation.error).toBeDefined();
            expect(validation.error).toContain('too large');
          }
          
          // If adjustment results in valid stock, validation should pass
          if (newStock >= 0 && Math.abs(adjustment) <= 10000) {
            expect(validation.isValid).toBe(true);
            expect(validation.error).toBeUndefined();
          }
          
          // Test with allowNegative flag
          const validationWithNegative = validateStockAdjustment(currentStock, adjustment, true);
          if (Math.abs(adjustment) <= 10000) {
            expect(validationWithNegative.isValid).toBe(true);
          }
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Stock Status Monotonicity - As stock increases, status should never get worse', () => {
    fc.assert(
      fc.property(
        minStockArbitrary,
        fc.integer({ min: 0, max: 5000 }),
        fc.integer({ min: 0, max: 5000 }),
        (minStock, stock1, stock2) => {
          const lowerStock = Math.min(stock1, stock2);
          const higherStock = Math.max(stock1, stock2);
          
          const lowerStatus = calculateStockStatus(lowerStock, minStock);
          const higherStatus = calculateStockStatus(higherStock, minStock);
          
          // Define status hierarchy (lower number = better status)
          const statusHierarchy = {
            [StockStatus.CRITICAL]: 0,
            [StockStatus.LOW]: 1,
            [StockStatus.OPTIMAL]: 2,
          };
          
          // Higher stock should have equal or better status
          expect(statusHierarchy[higherStatus]).toBeGreaterThanOrEqual(statusHierarchy[lowerStatus]);
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Stock Percentage Bounds - Stock percentage should always be between 0 and 100', () => {
    fc.assert(
      fc.property(
        stockArbitrary,
        positiveStockArbitrary,
        (currentStock, minStock) => {
          const percentage = calculateStockPercentage(currentStock, minStock);
          
          expect(percentage).toBeGreaterThanOrEqual(0);
          expect(percentage).toBeLessThanOrEqual(100);
          expect(Number.isFinite(percentage)).toBe(true);
          
          // Zero stock should give 0%
          const zeroPercentage = calculateStockPercentage(0, minStock);
          expect(zeroPercentage).toBe(0);
          
          // Stock at 2x minimum should give 100%
          const optimalStock = minStock * 2;
          const optimalPercentage = calculateStockPercentage(optimalStock, minStock);
          expect(optimalPercentage).toBe(100);
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Significant Change Detection - Change detection should be consistent and handle edge cases', () => {
    fc.assert(
      fc.property(
        positiveStockArbitrary,
        positiveStockArbitrary,
        (oldStock, newStock) => {
          const isSignificant = isSignificantStockChange(oldStock, newStock);
          
          // Same stock should not be significant
          const sameStockChange = isSignificantStockChange(oldStock, oldStock);
          expect(sameStockChange).toBe(false);
          
          // Calculate expected significance using the same logic as the implementation
          const changePercentage = Math.abs((newStock - oldStock) / oldStock) * 100;
          const expectedSignificant = changePercentage >= 10;
          expect(isSignificant).toBe(expectedSignificant);
          
          // Test consistency: same inputs should always produce same output
          const isSignificant2 = isSignificantStockChange(oldStock, newStock);
          expect(isSignificant).toBe(isSignificant2);
          
          // Test zero old stock edge case
          const zeroOldStock = isSignificantStockChange(0, newStock);
          expect(zeroOldStock).toBe(newStock > 0);
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Reorder Quantity Logic - Reorder quantity should bring stock to safe levels', () => {
    fc.assert(
      fc.property(
        stockArbitrary,
        positiveStockArbitrary,
        usageArbitrary,
        (currentStock, minStock, averageUsage) => {
          const reorderQty = calculateReorderQuantity(currentStock, minStock, averageUsage);
          
          // Reorder quantity should be non-negative
          expect(reorderQty).toBeGreaterThanOrEqual(0);
          
          // Calculate expected reorder using the same logic as the implementation
          const baseReorder = Math.max(minStock * 3 - currentStock, 0);
          const usageBasedReorder = Math.max(averageUsage * 30 - currentStock, 0);
          const expectedReorder = Math.max(baseReorder, usageBasedReorder);
          
          expect(reorderQty).toBe(expectedReorder);
          
          // If current stock is already at or above 3x minimum AND above 30 days usage, reorder should be 0
          if (currentStock >= minStock * 3 && currentStock >= averageUsage * 30) {
            expect(reorderQty).toBe(0);
          }
          
          // Test consistency: same inputs should always produce same output
          const reorderQty2 = calculateReorderQuantity(currentStock, minStock, averageUsage);
          expect(reorderQty).toBe(reorderQty2);
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Status Calculation Edge Cases - Handle edge cases correctly', () => {
    fc.assert(
      fc.property(
        positiveStockArbitrary,
        (minStock) => {
          // Zero stock should always be critical
          expect(calculateStockStatus(0, minStock)).toBe(StockStatus.CRITICAL);
          
          // Stock exactly at minimum should be low
          expect(calculateStockStatus(minStock, minStock)).toBe(StockStatus.LOW);
          
          // Stock above minimum should be optimal
          expect(calculateStockStatus(minStock + 1, minStock)).toBe(StockStatus.OPTIMAL);
          
          // Stock at critical threshold should be critical
          const criticalThreshold = Math.floor(minStock * 0.5);
          if (criticalThreshold > 0) {
            expect(calculateStockStatus(criticalThreshold, minStock)).toBe(StockStatus.CRITICAL);
          }
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Validation Consistency - Validation should be deterministic', () => {
    fc.assert(
      fc.property(
        stockArbitrary,
        adjustmentArbitrary,
        fc.boolean(),
        (currentStock, adjustment, allowNegative) => {
          const validation1 = validateStockAdjustment(currentStock, adjustment, allowNegative);
          const validation2 = validateStockAdjustment(currentStock, adjustment, allowNegative);
          
          // Same inputs should produce same results
          expect(validation1.isValid).toBe(validation2.isValid);
          expect(validation1.error).toBe(validation2.error);
          
          // Validation result should match expected logic
          const newStock = currentStock + adjustment;
          const expectedValid = (allowNegative || newStock >= 0) && Math.abs(adjustment) <= 10000;
          expect(validation1.isValid).toBe(expectedValid);
        }
      ),
      { numRuns: 20 }
    );
  });
});
