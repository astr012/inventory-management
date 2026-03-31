/**
 * Property-based tests for Asset database operations
 * Feature: inventory-management-system
 */

import { describe, test, expect, beforeEach, afterEach, beforeAll } from 'vitest';
import fc from 'fast-check';
import { AssetService } from '../assets';
import { CategoryService } from '../categories';
import { testPrisma, cleanTestData } from '../../test-connection';
import type { CreateAssetInput, CreateCategoryInput } from '@/types/database';

// Test data generators
const assetNameArbitrary = fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0);
const stockArbitrary = fc.integer({ min: 0, max: 10000 });
const minStockArbitrary = fc.integer({ min: 1, max: 100 });
const priceArbitrary = fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true });

const categoryInputArbitrary: fc.Arbitrary<CreateCategoryInput> = fc.record({
  name: fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
  description: fc.option(fc.string({ maxLength: 200 })),
});

const assetInputArbitrary = (categoryId: string): fc.Arbitrary<CreateAssetInput> => fc.record({
  name: assetNameArbitrary,
  categoryId: fc.constant(categoryId),
  stock: stockArbitrary,
  minStock: minStockArbitrary,
  price: priceArbitrary,
});

describe('Asset Database Operations - Property Tests', () => {
  let testCategoryId: string;

  beforeAll(async () => {
    // Clean any existing test data
    await cleanTestData();
  });

  beforeEach(async () => {
    // Create a test category for asset tests
    const category = await CategoryService.createCategory({
      name: `Test Category ${Date.now()}`,
      description: 'Test category for asset tests',
    });
    testCategoryId = category.id;
  });

  afterEach(async () => {
    // Clean up test data
    try {
      // Delete all assets in the test category
      const assets = await testPrisma.asset.findMany({
        where: { categoryId: testCategoryId },
      });
      
      for (const asset of assets) {
        await AssetService.deleteAsset(asset.id);
      }
      
      // Delete the test category
      await CategoryService.deleteCategory(testCategoryId);
    } catch (error) {
      // Ignore cleanup errors
      console.warn('Cleanup error:', error);
    }
  });

  test('Property 1: Asset Creation Persistence - For any valid asset data, creating an asset should result in the asset being stored in the database with all provided information intact', async () => {
    await fc.assert(
      fc.asyncProperty(
        assetInputArbitrary(testCategoryId),
        async (assetData) => {
          // Create the asset
          const createdAsset = await AssetService.createAsset(assetData);
          
          // Retrieve the asset from database
          const retrievedAsset = await AssetService.getAssetById(createdAsset.id);
          
          // Verify the asset exists and data matches
          expect(retrievedAsset).not.toBeNull();
          expect(retrievedAsset!.name).toBe(assetData.name);
          expect(retrievedAsset!.categoryId).toBe(assetData.categoryId);
          expect(retrievedAsset!.stock).toBe(assetData.stock);
          expect(retrievedAsset!.minStock).toBe(assetData.minStock);
          expect(retrievedAsset!.price).toBe(assetData.price);
          expect(retrievedAsset!.sku).toBeDefined();
          expect(retrievedAsset!.status).toBeDefined();
          
          // Clean up
          await AssetService.deleteAsset(createdAsset.id);
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property 2: Asset Update Consistency - For any existing asset and any valid update data, updating the asset should result in the database reflecting exactly the changes specified', async () => {
    await fc.assert(
      fc.asyncProperty(
        assetInputArbitrary(testCategoryId),
        fc.record({
          name: fc.option(assetNameArbitrary),
          stock: fc.option(stockArbitrary),
          minStock: fc.option(minStockArbitrary),
          price: fc.option(priceArbitrary),
        }),
        async (initialData, updateData) => {
          // Create initial asset
          const createdAsset = await AssetService.createAsset(initialData);
          
          // Update the asset
          const updatedAsset = await AssetService.updateAsset(createdAsset.id, updateData);
          
          // Retrieve the asset from database
          const retrievedAsset = await AssetService.getAssetById(createdAsset.id);
          
          // Verify updates were applied correctly
          expect(retrievedAsset).not.toBeNull();
          expect(retrievedAsset!.id).toBe(createdAsset.id);
          
          // Check each field - should be updated value or original value
          expect(retrievedAsset!.name).toBe(updateData.name ?? initialData.name);
          expect(retrievedAsset!.stock).toBe(updateData.stock ?? initialData.stock);
          expect(retrievedAsset!.minStock).toBe(updateData.minStock ?? initialData.minStock);
          expect(retrievedAsset!.price).toBe(updateData.price ?? initialData.price);
          
          // Verify the update is reflected in the returned asset too
          expect(updatedAsset.name).toBe(updateData.name ?? initialData.name);
          expect(updatedAsset.stock).toBe(updateData.stock ?? initialData.stock);
          expect(updatedAsset.minStock).toBe(updateData.minStock ?? initialData.minStock);
          expect(updatedAsset.price).toBe(updateData.price ?? initialData.price);
          
          // Clean up
          await AssetService.deleteAsset(createdAsset.id);
        }
      ),
      { numRuns: 20 }
    );
  });

  test('Property 3: Asset Deletion Completeness - For any existing asset, deleting the asset should result in the asset no longer being retrievable from the database', async () => {
    await fc.assert(
      fc.asyncProperty(
        assetInputArbitrary(testCategoryId),
        async (assetData) => {
          // Create the asset
          const createdAsset = await AssetService.createAsset(assetData);
          
          // Verify asset exists
          const beforeDeletion = await AssetService.getAssetById(createdAsset.id);
          expect(beforeDeletion).not.toBeNull();
          
          // Delete the asset
          await AssetService.deleteAsset(createdAsset.id);
          
          // Verify asset no longer exists
          const afterDeletion = await AssetService.getAssetById(createdAsset.id);
          expect(afterDeletion).toBeNull();
          
          // Also verify it's not in the assets list
          const allAssets = await AssetService.getAssets();
          const foundAsset = allAssets.find(asset => asset.id === createdAsset.id);
          expect(foundAsset).toBeUndefined();
        }
      ),
      { numRuns: 20 }
    );
  });
});
