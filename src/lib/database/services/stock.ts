/**
 * Stock management service layer
 * Provides stock level tracking, status calculation, and audit trail functionality
 */

import { getDbClient } from '../client';
import { StockStatus } from '@prisma/client';
import { calculateStockStatus, validateStockAdjustment } from '@/lib/utils/stock';
import type { 
  Asset, 
  StockAuditLog, 
  CreateStockAuditLogInput 
} from '@/types/database';

export class StockService {
  /**
   * Update stock level with validation and audit trail
   */
  static async updateStockLevel(
    assetId: string, 
    newStock: number, 
    reason?: string
  ): Promise<Asset> {
    const prisma = getDbClient();
    
    try {
      // Get current asset
      const currentAsset = await prisma.asset.findUnique({
        where: { id: assetId },
        include: { category: true },
      });

      if (!currentAsset) {
        throw new Error('Asset not found');
      }

      const adjustmentAmount = newStock - currentAsset.stock;

      // Validate stock adjustment
      const validation = validateStockAdjustment(currentAsset.stock, adjustmentAmount);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      // Calculate new status
      const newStatus = calculateStockStatus(newStock, currentAsset.minStock);

      // Use transaction to ensure data consistency
      const result = await prisma.$transaction(async (tx) => {
        // Update asset stock and status
        const updatedAsset = await tx.asset.update({
          where: { id: assetId },
          data: {
            stock: newStock,
            status: newStatus,
          },
          include: { category: true },
        });

        // Create audit log entry
        await tx.stockAuditLog.create({
          data: {
            assetId,
            previousStock: currentAsset.stock,
            newStock,
            adjustmentAmount,
            reason,
          },
        });

        return updatedAsset;
      });

      return this.mapPrismaAssetToAsset(result);
    } catch (error) {
      throw new Error(`Failed to update stock level: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Adjust stock level by a specific amount (positive or negative)
   */
  static async adjustStockLevel(
    assetId: string, 
    adjustmentAmount: number, 
    reason?: string
  ): Promise<Asset> {
    const prisma = getDbClient();
    
    try {
      // Get current asset
      const currentAsset = await prisma.asset.findUnique({
        where: { id: assetId },
      });

      if (!currentAsset) {
        throw new Error('Asset not found');
      }

      const newStock = currentAsset.stock + adjustmentAmount;
      
      return await this.updateStockLevel(assetId, newStock, reason);
    } catch (error) {
      throw new Error(`Failed to adjust stock level: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Recalculate and update status for an asset
   */
  static async recalculateAssetStatus(assetId: string): Promise<Asset> {
    const prisma = getDbClient();
    
    try {
      const asset = await prisma.asset.findUnique({
        where: { id: assetId },
        include: { category: true },
      });

      if (!asset) {
        throw new Error('Asset not found');
      }

      const newStatus = calculateStockStatus(asset.stock, asset.minStock);

      // Only update if status has changed
      if (newStatus !== asset.status) {
        const updatedAsset = await prisma.asset.update({
          where: { id: assetId },
          data: { status: newStatus },
          include: { category: true },
        });

        return this.mapPrismaAssetToAsset(updatedAsset);
      }

      return this.mapPrismaAssetToAsset(asset);
    } catch (error) {
      throw new Error(`Failed to recalculate asset status: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Recalculate status for all assets
   */
  static async recalculateAllAssetStatuses(): Promise<number> {
    const prisma = getDbClient();
    
    try {
      const assets = await prisma.asset.findMany();
      let updatedCount = 0;

      for (const asset of assets) {
        const newStatus = calculateStockStatus(asset.stock, asset.minStock);
        
        if (newStatus !== asset.status) {
          await prisma.asset.update({
            where: { id: asset.id },
            data: { status: newStatus },
          });
          updatedCount++;
        }
      }

      return updatedCount;
    } catch (error) {
      throw new Error(`Failed to recalculate all asset statuses: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get audit trail for an asset
   */
  static async getAssetAuditTrail(
    assetId: string, 
    limit: number = 50
  ): Promise<StockAuditLog[]> {
    const prisma = getDbClient();
    
    try {
      const auditLogs = await prisma.stockAuditLog.findMany({
        where: { assetId },
        orderBy: { timestamp: 'desc' },
        take: limit,
        include: {
          asset: {
            include: { category: true },
          },
        },
      });

      return auditLogs.map(this.mapPrismaAuditLogToAuditLog);
    } catch (error) {
      throw new Error(`Failed to get audit trail: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get recent stock adjustments across all assets
   */
  static async getRecentStockAdjustments(limit: number = 100): Promise<StockAuditLog[]> {
    const prisma = getDbClient();
    
    try {
      const auditLogs = await prisma.stockAuditLog.findMany({
        orderBy: { timestamp: 'desc' },
        take: limit,
        include: {
          asset: {
            include: { category: true },
          },
        },
      });

      return auditLogs.map(this.mapPrismaAuditLogToAuditLog);
    } catch (error) {
      throw new Error(`Failed to get recent stock adjustments: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get assets that need status recalculation
   */
  static async getAssetsNeedingStatusUpdate(): Promise<Asset[]> {
    const prisma = getDbClient();
    
    try {
      const assets = await prisma.asset.findMany({
        include: { category: true },
      });

      const assetsNeedingUpdate = assets.filter(asset => {
        const calculatedStatus = calculateStockStatus(asset.stock, asset.minStock);
        return calculatedStatus !== asset.status;
      });

      return assetsNeedingUpdate.map(this.mapPrismaAssetToAsset);
    } catch (error) {
      throw new Error(`Failed to get assets needing status update: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Validate stock adjustment before applying
   */
  static validateStockAdjustment(
    currentStock: number,
    adjustmentAmount: number,
    allowNegative: boolean = false
  ): { isValid: boolean; error?: string } {
    return validateStockAdjustment(currentStock, adjustmentAmount, allowNegative);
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

  /**
   * Map Prisma audit log to application StockAuditLog type
   */
  private static mapPrismaAuditLogToAuditLog(prismaAuditLog: any): StockAuditLog {
    return {
      id: prismaAuditLog.id,
      assetId: prismaAuditLog.assetId,
      previousStock: prismaAuditLog.previousStock,
      newStock: prismaAuditLog.newStock,
      adjustmentAmount: prismaAuditLog.adjustmentAmount,
      reason: prismaAuditLog.reason,
      timestamp: prismaAuditLog.timestamp,
      asset: prismaAuditLog.asset ? this.mapPrismaAssetToAsset(prismaAuditLog.asset) : undefined,
    };
  }
}