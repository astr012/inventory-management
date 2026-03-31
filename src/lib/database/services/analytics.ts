/**
 * Analytics database service layer
 * Provides analytics and statistics calculations
 */

import { prisma } from '../index';
import { StockStatus } from '@prisma/client';

export interface AnalyticsOverview {
  totalAssets: number;
  totalMarketValue: number;
  activeUnits: number;
  lowStockCount: number;
  criticalStockCount: number;
  categoriesCount: number;
  averageStockLevel: number;
  totalStockValue: number;
}

export interface CategoryAnalytics {
  categoryId: string;
  categoryName: string;
  assetCount: number;
  totalValue: number;
  averageStock: number;
  lowStockCount: number;
  criticalStockCount: number;
}

export class AnalyticsService {
  /**
   * Get comprehensive analytics overview
   */
  static async getOverview(): Promise<AnalyticsOverview> {
    try {
      // Get all assets with categories
      const assets = await prisma.asset.findMany({
        include: {
          category: true,
        },
      });

      // Get categories count
      const categoriesCount = await prisma.category.count();

      // Calculate metrics
      const totalAssets = assets.length;
      const activeUnits = assets.reduce((sum, asset) => sum + asset.stock, 0);
      const totalMarketValue = assets.reduce((sum, asset) => sum + (Number(asset.price) * asset.stock), 0);
      const lowStockCount = assets.filter(asset => asset.status === StockStatus.LOW).length;
      const criticalStockCount = assets.filter(asset => asset.status === StockStatus.CRITICAL).length;
      const averageStockLevel = totalAssets > 0 ? activeUnits / totalAssets : 0;
      const totalStockValue = assets.reduce((sum, asset) => sum + Number(asset.price), 0);

      return {
        totalAssets,
        totalMarketValue,
        activeUnits,
        lowStockCount,
        criticalStockCount,
        categoriesCount,
        averageStockLevel: Math.round(averageStockLevel * 100) / 100, // Round to 2 decimal places
        totalStockValue,
      };
    } catch (error) {
      throw new Error(`Failed to get analytics overview: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get analytics by category
   */
  static async getCategoryAnalytics(): Promise<CategoryAnalytics[]> {
    try {
      const categories = await prisma.category.findMany({
        include: {
          assets: true,
        },
        orderBy: {
          name: 'asc',
        },
      });

      return categories.map(category => {
        const assets = category.assets;
        const assetCount = assets.length;
        const totalValue = assets.reduce((sum, asset) => sum + (Number(asset.price) * asset.stock), 0);
        const averageStock = assetCount > 0 ? assets.reduce((sum, asset) => sum + asset.stock, 0) / assetCount : 0;
        const lowStockCount = assets.filter(asset => asset.status === StockStatus.LOW).length;
        const criticalStockCount = assets.filter(asset => asset.status === StockStatus.CRITICAL).length;

        return {
          categoryId: category.id,
          categoryName: category.name,
          assetCount,
          totalValue,
          averageStock: Math.round(averageStock * 100) / 100,
          lowStockCount,
          criticalStockCount,
        };
      });
    } catch (error) {
      throw new Error(`Failed to get category analytics: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get stock status distribution
   */
  static async getStockStatusDistribution(): Promise<{
    optimal: number;
    low: number;
    critical: number;
  }> {
    try {
      const [optimal, low, critical] = await Promise.all([
        prisma.asset.count({ where: { status: StockStatus.OPTIMAL } }),
        prisma.asset.count({ where: { status: StockStatus.LOW } }),
        prisma.asset.count({ where: { status: StockStatus.CRITICAL } }),
      ]);

      return { optimal, low, critical };
    } catch (error) {
      throw new Error(`Failed to get stock status distribution: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Calculate percentage change between two values
   */
  static calculatePercentageChange(current: number, previous: number): number {
    if (previous === 0) {
      return current > 0 ? 100 : 0;
    }
    return Math.round(((current - previous) / previous) * 100 * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Get top assets by value
   */
  static async getTopAssetsByValue(limit = 10): Promise<Array<{
    id: string;
    name: string;
    sku: string;
    totalValue: number;
    stock: number;
    price: number;
    categoryName: string;
  }>> {
    try {
      const assets = await prisma.asset.findMany({
        include: {
          category: true,
        },
        orderBy: [
          {
            price: 'desc',
          },
        ],
        take: limit,
      });

      return assets.map(asset => ({
        id: asset.id,
        name: asset.name,
        sku: asset.sku,
        totalValue: Number(asset.price) * asset.stock,
        stock: asset.stock,
        price: Number(asset.price),
        categoryName: asset.category.name,
      }));
    } catch (error) {
      throw new Error(`Failed to get top assets by value: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}