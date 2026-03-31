/**
 * Property-based tests for analytics calculations
 * Feature: inventory-management-system
 */

import { describe, test, expect } from 'vitest';
import fc from 'fast-check';
import { 
  calculateAnalyticsOverview,
  calculateCategoryBreakdown,
  calculateRealTimeMetrics,
  updateAnalyticsWithRealTimeData,
  calculateInventoryHealthScore
} from '../analytics';
import { calculatePercentageChange } from '../format';
import { Asset, Category, StockStatus } from '@/types/database';
import { AnalyticsOverview } from '@/types/api';

// Test data generators
const assetNameArbitrary = fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0);
const skuArbitrary = fc.string({ minLength: 3, maxLength: 20 }).filter(s => s.trim().length > 0);
const categoryIdArbitrary = fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0);
const stockArbitrary = fc.integer({ min: 0, max: 10000 });
const minStockArbitrary = fc.integer({ min: 1, max: 100 });
const priceArbitrary = fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true, noDefaultInfinity: true });
const statusArbitrary = fc.constantFrom(StockStatus.OPTIMAL, StockStatus.LOW, StockStatus.CRITICAL);

const assetArbitrary: fc.Arbitrary<Asset> = fc.record({
  id: fc.string({ minLength: 1, maxLength: 50 }),
  name: assetNameArbitrary,
  sku: skuArbitrary,
  categoryId: categoryIdArbitrary,
  stock: stockArbitrary,
  minStock: minStockArbitrary,
  price: priceArbitrary,
  status: statusArbitrary,
  createdAt: fc.date(),
  updatedAt: fc.date(),
});

const categoryArbitrary: fc.Arbitrary<Category> = fc.record({
  id: categoryIdArbitrary,
  name: fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
  description: fc.option(fc.string({ maxLength: 200 })),
  createdAt: fc.date(),
  updatedAt: fc.date(),
});

const analyticsOverviewArbitrary: fc.Arbitrary<AnalyticsOverview> = fc.record({
  totalAssets: fc.integer({ min: 0, max: 10000 }),
  totalValue: fc.float({ min: Math.fround(0), max: Math.fround(1000000), noNaN: true, noDefaultInfinity: true }),
  lowStockCount: fc.integer({ min: 0, max: 1000 }),
  criticalStockCount: fc.integer({ min: 0, max: 1000 }),
  totalCategories: fc.integer({ min: 0, max: 100 }),
  averageStockLevel: fc.float({ min: Math.fround(0), max: Math.fround(1000), noNaN: true, noDefaultInfinity: true }),
  recentActivity: fc.record({
    assetsAdded: fc.integer({ min: 0, max: 100 }),
    stockAdjustments: fc.integer({ min: 0, max: 1000 }),
    period: fc.constantFrom('7 days', '30 days', '90 days'),
  }),
});

describe('Analytics Calculations - Property Tests', () => {
  test('Property 12: Analytics Update Consistency - For any change to asset data, the analytics should recalculate to reflect the updated information accurately', () => {
    fc.assert(
      fc.property(
        fc.array(assetArbitrary, { minLength: 1, maxLength: 50 }),
        fc.array(categoryArbitrary, { minLength: 1, maxLength: 10 }),
        analyticsOverviewArbitrary,
        (assets, categories, currentOverview) => {
          // Ensure categories have unique IDs
          const uniqueCategories = categories.reduce((acc, category, index) => {
            const uniqueId = `cat-${index}`;
            acc.push({ ...category, id: uniqueId });
            return acc;
          }, [] as Category[]);

          // Ensure assets have valid category IDs
          const validCategoryIds = uniqueCategories.map(c => c.id);
          const validAssets = assets.map((asset, index) => ({
            ...asset,
            categoryId: validCategoryIds[index % validCategoryIds.length]
          }));

          const updatedOverview = updateAnalyticsWithRealTimeData(currentOverview, validAssets, uniqueCategories);
          const directCalculation = calculateAnalyticsOverview(validAssets);
          directCalculation.totalCategories = uniqueCategories.length;

          // The updated overview should match direct calculation for core metrics
          expect(updatedOverview.totalAssets).toBe(directCalculation.totalAssets);
          expect(updatedOverview.totalValue).toBeCloseTo(directCalculation.totalValue, 5); // Reduced precision
          expect(updatedOverview.lowStockCount).toBe(directCalculation.lowStockCount);
          expect(updatedOverview.criticalStockCount).toBe(directCalculation.criticalStockCount);
          expect(updatedOverview.totalCategories).toBe(uniqueCategories.length);
          expect(updatedOverview.averageStockLevel).toBeCloseTo(directCalculation.averageStockLevel, 5); // Reduced precision
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property 13: Percentage Change Calculation - For any before and after metric values, the calculated percentage change should accurately represent the relative change between the values', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true, noDefaultInfinity: true }),
        fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true, noDefaultInfinity: true }),
        (previousValue, currentValue) => {
          const percentageChange = calculatePercentageChange(currentValue, previousValue);
          
          // Verify the mathematical relationship
          const expectedChange = ((currentValue - previousValue) / previousValue) * 100;
          expect(percentageChange).toBeCloseTo(expectedChange, 5); // Reduced precision for float comparison
          
          // Test edge cases
          if (currentValue > previousValue) {
            expect(percentageChange).toBeGreaterThan(0);
          } else if (currentValue < previousValue) {
            expect(percentageChange).toBeLessThan(0);
          } else {
            expect(percentageChange).toBe(0);
          }
          
          // Test that the calculation is reversible (with tolerance for floating point precision)
          const reconstructedValue = previousValue * (1 + percentageChange / 100);
          expect(reconstructedValue).toBeCloseTo(currentValue, 5);
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Analytics Overview Consistency - For any set of assets, calculated metrics should be mathematically consistent', () => {
    fc.assert(
      fc.property(
        fc.array(assetArbitrary, { minLength: 0, maxLength: 100 }),
        (assets) => {
          const overview = calculateAnalyticsOverview(assets);
          
          // Total assets should match array length
          expect(overview.totalAssets).toBe(assets.length);
          
          // Total value should be sum of (price * stock) for all assets
          const expectedTotalValue = assets.reduce((sum, asset) => sum + (asset.price * asset.stock), 0);
          expect(overview.totalValue).toBeCloseTo(expectedTotalValue, 5); // Reduced precision for float comparison
          
          // Stock counts should be accurate
          const expectedLowStock = assets.filter(asset => asset.status === StockStatus.LOW).length;
          const expectedCriticalStock = assets.filter(asset => asset.status === StockStatus.CRITICAL).length;
          expect(overview.lowStockCount).toBe(expectedLowStock);
          expect(overview.criticalStockCount).toBe(expectedCriticalStock);
          
          // Average stock level calculation
          if (assets.length > 0) {
            const totalStock = assets.reduce((sum, asset) => sum + asset.stock, 0);
            const expectedAverage = totalStock / assets.length;
            expect(overview.averageStockLevel).toBeCloseTo(expectedAverage, 5); // Reduced precision
          } else {
            expect(overview.averageStockLevel).toBe(0);
          }
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Category Breakdown Completeness - For any set of assets and categories, breakdown should account for all assets and categories', () => {
    fc.assert(
      fc.property(
        fc.array(assetArbitrary, { minLength: 0, maxLength: 50 }),
        fc.array(categoryArbitrary, { minLength: 1, maxLength: 10 }),
        (assets, categories) => {
          // Ensure categories have unique IDs
          const uniqueCategories = categories.reduce((acc, category, index) => {
            const uniqueId = `cat-${index}`;
            acc.push({ ...category, id: uniqueId });
            return acc;
          }, [] as Category[]);

          // Ensure all assets have valid category IDs
          const validCategoryIds = uniqueCategories.map(c => c.id);
          const validAssets = assets.map((asset, index) => ({
            ...asset,
            categoryId: validCategoryIds[index % validCategoryIds.length]
          }));

          const breakdown = calculateCategoryBreakdown(validAssets, uniqueCategories);
          
          // Should have entry for each category
          expect(breakdown.length).toBe(uniqueCategories.length);
          
          // Sum of asset counts should equal total assets
          const totalAssetCount = breakdown.reduce((sum, cat) => sum + cat.assetCount, 0);
          expect(totalAssetCount).toBe(validAssets.length);
          
          // Each category should be represented
          const breakdownCategoryIds = breakdown.map(b => b.categoryId).sort();
          const expectedCategoryIds = uniqueCategories.map(c => c.id).sort();
          expect(breakdownCategoryIds).toEqual(expectedCategoryIds);
          
          // Values should be non-negative
          breakdown.forEach(cat => {
            expect(cat.assetCount).toBeGreaterThanOrEqual(0);
            expect(cat.totalValue).toBeGreaterThanOrEqual(0);
            expect(cat.averageStock).toBeGreaterThanOrEqual(0);
          });
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Health Score Bounds - For any set of assets, health score should be between 0 and 100', () => {
    fc.assert(
      fc.property(
        fc.array(assetArbitrary, { minLength: 0, maxLength: 100 }),
        (assets) => {
          const healthScore = calculateInventoryHealthScore(assets);
          
          expect(healthScore).toBeGreaterThanOrEqual(0);
          expect(healthScore).toBeLessThanOrEqual(100);
          expect(Number.isInteger(healthScore)).toBe(true);
          
          // Empty array should return 100
          if (assets.length === 0) {
            expect(healthScore).toBe(100);
          }
          
          // All optimal should return 100
          const allOptimal = assets.every(asset => asset.status === StockStatus.OPTIMAL);
          if (allOptimal && assets.length > 0) {
            expect(healthScore).toBe(100);
          }
          
          // All critical should return 20
          const allCritical = assets.every(asset => asset.status === StockStatus.CRITICAL);
          if (allCritical && assets.length > 0) {
            expect(healthScore).toBe(20);
          }
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Real-time Metrics Consistency - Real-time metrics should match direct calculations', () => {
    fc.assert(
      fc.property(
        fc.array(assetArbitrary, { minLength: 0, maxLength: 50 }),
        fc.array(categoryArbitrary, { minLength: 1, maxLength: 10 }),
        (assets, categories) => {
          // Ensure categories have unique IDs
          const uniqueCategories = categories.reduce((acc, category, index) => {
            const uniqueId = `cat-${index}`;
            acc.push({ ...category, id: uniqueId });
            return acc;
          }, [] as Category[]);

          // Ensure valid category relationships
          const validCategoryIds = uniqueCategories.map(c => c.id);
          const validAssets = assets.map((asset, index) => ({
            ...asset,
            categoryId: validCategoryIds[index % validCategoryIds.length]
          }));

          const realTimeMetrics = calculateRealTimeMetrics(validAssets, uniqueCategories);
          const directOverview = calculateAnalyticsOverview(validAssets);
          
          expect(realTimeMetrics.totalAssets).toBe(directOverview.totalAssets);
          expect(realTimeMetrics.totalValue).toBeCloseTo(directOverview.totalValue, 5); // Reduced precision
          expect(realTimeMetrics.lowStockCount).toBe(directOverview.lowStockCount);
          expect(realTimeMetrics.criticalStockCount).toBe(directOverview.criticalStockCount);
          expect(realTimeMetrics.averageStockLevel).toBeCloseTo(directOverview.averageStockLevel, 5); // Reduced precision
          expect(realTimeMetrics.totalCategories).toBe(uniqueCategories.length);
          
          // Health score should be valid
          expect(realTimeMetrics.healthScore).toBeGreaterThanOrEqual(0);
          expect(realTimeMetrics.healthScore).toBeLessThanOrEqual(100);
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Percentage Change Edge Cases - Handle zero and negative values correctly', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0), max: Math.fround(10000), noNaN: true, noDefaultInfinity: true }),
        (currentValue) => {
          // Test with zero previous value
          const changeFromZero = calculatePercentageChange(currentValue, 0);
          if (currentValue > 0) {
            expect(changeFromZero).toBe(100);
          } else {
            expect(changeFromZero).toBe(0);
          }
          
          // Test with same values
          const changeFromSame = calculatePercentageChange(currentValue, currentValue);
          expect(changeFromSame).toBe(0);
          
          // Test doubling
          if (currentValue > 0) {
            const changeFromHalf = calculatePercentageChange(currentValue, currentValue / 2);
            expect(changeFromHalf).toBeCloseTo(100, 5);
          }
        }
      ),
      { numRuns: 20 }
    );
  });
});
