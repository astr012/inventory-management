/**
 * Asset database service layer
 * Provides CRUD operations and business logic for asset management
 */

import { getDbClient } from '../client';
import { StockStatus } from '@prisma/client';
import { calculateStockStatus } from '@/lib/utils/stock';
import type { 
  Asset, 
  CreateAssetInput, 
  UpdateAssetInput, 
  StockAdjustment 
} from '@/types/database';

export class AssetService {
  /**
   * Create a new asset with auto-generated SKU
   */
  static async createAsset(data: CreateAssetInput): Promise<Asset> {
    const prisma = getDbClient();
    
    try {
      // Generate unique SKU
      const sku = await this.generateUniqueSKU(data.name);
      
      // Calculate initial status based on stock levels
      const status = calculateStockStatus(data.stock, data.minStock);
      
      const asset = await prisma.asset.create({
        data: {
          ...data,
          sku,
          status,
        },
        include: {
          category: true,
        },
      });

      return this.mapPrismaAssetToAsset(asset);
    } catch (error) {
      throw new Error(`Failed to create asset: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get asset by ID
   */
  static async getAssetById(id: string): Promise<Asset | null> {
    const prisma = getDbClient();
    
    try {
      const asset = await prisma.asset.findUnique({
        where: { id },
        include: {
          category: true,
        },
      });

      return asset ? this.mapPrismaAssetToAsset(asset) : null;
    } catch (error) {
      throw new Error(`Failed to get asset: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get all assets with optional filtering
   */
  static async getAssets(filters?: {
    categoryId?: string;
    status?: StockStatus;
    search?: string;
  }): Promise<Asset[]> {
    const prisma = getDbClient();
    
    try {
      const where: any = {};

      if (filters?.categoryId) {
        where.categoryId = filters.categoryId;
      }

      if (filters?.status) {
        where.status = filters.status;
      }

      if (filters?.search) {
        where.OR = [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { sku: { contains: filters.search, mode: 'insensitive' } },
        ];
      }

      const assets = await prisma.asset.findMany({
        where,
        include: {
          category: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return assets.map(this.mapPrismaAssetToAsset);
    } catch (error) {
      throw new Error(`Failed to get assets: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update asset by ID
   */
  static async updateAsset(id: string, data: UpdateAssetInput): Promise<Asset> {
    const prisma = getDbClient();
    
    try {
      // Get current asset to calculate new status if stock changed
      const currentAsset = await prisma.asset.findUnique({
        where: { id },
      });

      if (!currentAsset) {
        throw new Error('Asset not found');
      }

      // Calculate new status if stock or minStock changed
      const newStock = data.stock ?? currentAsset.stock;
      const newMinStock = data.minStock ?? currentAsset.minStock;
      const status = calculateStockStatus(newStock, newMinStock);

      const updatedAsset = await prisma.asset.update({
        where: { id },
        data: {
          ...data,
          status,
        },
        include: {
          category: true,
        },
      });

      return this.mapPrismaAssetToAsset(updatedAsset);
    } catch (error) {
      throw new Error(`Failed to update asset: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Delete asset by ID
   */
  static async deleteAsset(id: string): Promise<void> {
    const prisma = getDbClient();
    
    try {
      await prisma.asset.delete({
        where: { id },
      });
    } catch (error) {
      throw new Error(`Failed to delete asset: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update stock level for an asset
   */
  static async updateStock(id: string, newStock: number, reason?: string): Promise<Asset> {
    // Use the enhanced StockService for stock updates
    const { StockService } = await import('./stock');
    return StockService.updateStockLevel(id, newStock, reason);
  }

  /**
   * Get assets with low or critical stock
   */
  static async getLowStockAssets(): Promise<Asset[]> {
    const prisma = getDbClient();
    
    try {
      const assets = await prisma.asset.findMany({
        where: {
          status: {
            in: [StockStatus.LOW, StockStatus.CRITICAL],
          },
        },
        include: {
          category: true,
        },
        orderBy: {
          status: 'desc', // CRITICAL first, then LOW
        },
      });

      return assets.map(this.mapPrismaAssetToAsset);
    } catch (error) {
      throw new Error(`Failed to get low stock assets: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate unique SKU for an asset
   */
  private static async generateUniqueSKU(name: string): Promise<string> {
    const prefix = name.substring(0, 3).toUpperCase();
    let counter = 1;
    let sku = `${prefix}-${counter.toString().padStart(4, '0')}`;

    while (await this.skuExists(sku)) {
      counter++;
      sku = `${prefix}-${counter.toString().padStart(4, '0')}`;
    }

    return sku;
  }

  /**
   * Check if SKU already exists
   */
  private static async skuExists(sku: string): Promise<boolean> {
    const prisma = getDbClient();
    
    const asset = await prisma.asset.findUnique({
      where: { sku },
    });
    return !!asset;
  }

  /**
   * Map Prisma asset to application Asset type
   */
  private static mapPrismaAssetToAsset(prismaAsset: any): Asset {
    return {
      id: prismaAsset.id,
      name: prismaAsset.name,
      sku: prismaAsset.sku,
      categoryId: prismaAsset.categoryId,
      stock: prismaAsset.stock,
      minStock: prismaAsset.minStock,
      price: Number(prismaAsset.price),
      status: prismaAsset.status,
      createdAt: prismaAsset.createdAt,
      updatedAt: prismaAsset.updatedAt,
      category: prismaAsset.category ? {
        id: prismaAsset.category.id,
        name: prismaAsset.category.name,
        description: prismaAsset.category.description,
        createdAt: prismaAsset.category.createdAt,
        updatedAt: prismaAsset.category.updatedAt,
      } : undefined,
    };
  }
}