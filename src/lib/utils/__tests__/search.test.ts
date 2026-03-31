/**
 * Property-based tests for search and filtering functionality
 * Feature: inventory-management-system
 */

import { describe, test, expect } from 'vitest';
import fc from 'fast-check';
import { searchAssets, filterAssetsByCategory } from '../search';
import { Asset, Category, StockStatus } from '@/types/database';

// Test data generators
const assetNameArbitrary = fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0);
const skuArbitrary = fc.string({ minLength: 3, maxLength: 20 }).filter(s => s.trim().length > 0);
const categoryIdArbitrary = fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0);
const stockArbitrary = fc.integer({ min: 0, max: 10000 });
const minStockArbitrary = fc.integer({ min: 1, max: 100 });
const priceArbitrary = fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true });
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

describe('Search and Filtering - Property Tests', () => {
  test('Property 9: Search Result Accuracy - For any search term and any set of assets, the search results should include all and only those assets whose name or SKU contains the search term', () => {
    fc.assert(
      fc.property(
        fc.array(assetArbitrary, { minLength: 0, maxLength: 20 }),
        fc.string({ minLength: 0, maxLength: 50 }),
        (assets, searchTerm) => {
          const results = searchAssets(assets, searchTerm);
          
          // If search term is empty or whitespace, should return all assets
          if (!searchTerm.trim()) {
            expect(results).toEqual(assets);
            return;
          }
          
          const normalizedSearchTerm = searchTerm.toLowerCase().trim();
          
          // Every result should contain the search term in name or SKU
          results.forEach(asset => {
            const nameMatches = asset.name.toLowerCase().includes(normalizedSearchTerm);
            const skuMatches = asset.sku.toLowerCase().includes(normalizedSearchTerm);
            expect(nameMatches || skuMatches).toBe(true);
          });
          
          // Every asset that contains the search term should be in results
          assets.forEach(asset => {
            const nameMatches = asset.name.toLowerCase().includes(normalizedSearchTerm);
            const skuMatches = asset.sku.toLowerCase().includes(normalizedSearchTerm);
            
            if (nameMatches || skuMatches) {
              expect(results).toContainEqual(asset);
            }
          });
          
          // Results should be a subset of original assets
          results.forEach(result => {
            expect(assets).toContainEqual(result);
          });
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property 10: Category Filter Accuracy - For any selected category and any set of assets, the filtered results should include all and only those assets that belong to the selected category', () => {
    fc.assert(
      fc.property(
        fc.array(assetArbitrary, { minLength: 0, maxLength: 20 }),
        categoryIdArbitrary,
        (assets, selectedCategoryId) => {
          const results = filterAssetsByCategory(assets, selectedCategoryId);
          
          // If category is 'all' or empty, should return all assets
          if (!selectedCategoryId || selectedCategoryId === 'all') {
            expect(results).toEqual(assets);
            return;
          }
          
          // Every result should belong to the selected category
          results.forEach(asset => {
            expect(asset.categoryId).toBe(selectedCategoryId);
          });
          
          // Every asset that belongs to the selected category should be in results
          assets.forEach(asset => {
            if (asset.categoryId === selectedCategoryId) {
              expect(results).toContainEqual(asset);
            }
          });
          
          // Results should be a subset of original assets
          results.forEach(result => {
            expect(assets).toContainEqual(result);
          });
          
          // No asset from other categories should be in results
          results.forEach(result => {
            expect(result.categoryId).toBe(selectedCategoryId);
          });
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Search and Category Filter Combination - When both search and category filters are applied, results should satisfy both conditions', () => {
    fc.assert(
      fc.property(
        fc.array(assetArbitrary, { minLength: 0, maxLength: 20 }),
        fc.string({ minLength: 1, maxLength: 50 }),
        categoryIdArbitrary,
        (assets, searchTerm, categoryId) => {
          // Apply search first, then category filter
          const searchResults = searchAssets(assets, searchTerm);
          const finalResults = filterAssetsByCategory(searchResults, categoryId);
          
          const normalizedSearchTerm = searchTerm.toLowerCase().trim();
          
          // Every result should satisfy both conditions
          finalResults.forEach(asset => {
            // Should match search term
            const nameMatches = asset.name.toLowerCase().includes(normalizedSearchTerm);
            const skuMatches = asset.sku.toLowerCase().includes(normalizedSearchTerm);
            expect(nameMatches || skuMatches).toBe(true);
            
            // Should belong to selected category
            expect(asset.categoryId).toBe(categoryId);
          });
          
          // Results should be subset of both individual filters
          finalResults.forEach(result => {
            expect(searchResults).toContainEqual(result);
            expect(assets.filter(a => a.categoryId === categoryId)).toContainEqual(result);
          });
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Search Case Insensitivity - Search should work regardless of case in search term or asset data', () => {
    fc.assert(
      fc.property(
        fc.array(assetArbitrary, { minLength: 1, maxLength: 10 }),
        fc.string({ minLength: 1, maxLength: 20 }).filter(s => s.trim().length > 0),
        (assets, searchTerm) => {
          const lowerResults = searchAssets(assets, searchTerm.toLowerCase());
          const upperResults = searchAssets(assets, searchTerm.toUpperCase());
          const mixedResults = searchAssets(assets, searchTerm);
          
          // All variations should return the same results
          expect(lowerResults).toEqual(upperResults);
          expect(upperResults).toEqual(mixedResults);
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Empty Search Returns All Assets - When search term is empty or whitespace, all assets should be returned', () => {
    fc.assert(
      fc.property(
        fc.array(assetArbitrary, { minLength: 0, maxLength: 20 }),
        fc.constantFrom('', '   ', '\t', '\n', '  \t  \n  '),
        (assets, emptySearchTerm) => {
          const results = searchAssets(assets, emptySearchTerm);
          expect(results).toEqual(assets);
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property: Category Filter with Non-existent Category Returns Empty - When filtering by a category that no assets belong to, should return empty array', () => {
    fc.assert(
      fc.property(
        fc.array(assetArbitrary, { minLength: 1, maxLength: 20 }),
        fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
        (assets, nonExistentCategoryId) => {
          // Ensure the category ID doesn't exist in assets
          const existingCategoryIds = assets.map(a => a.categoryId);
          if (existingCategoryIds.includes(nonExistentCategoryId)) {
            return; // Skip this test case
          }
          
          const results = filterAssetsByCategory(assets, nonExistentCategoryId);
          expect(results).toEqual([]);
        }
      ),
      { numRuns: 20 }
    );
  });
});
