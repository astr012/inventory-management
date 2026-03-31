/**
 * Database model types for AetherStock Inventory Management System
 * These types represent the core data structures used throughout the application
 */

import { StockStatus as PrismaStockStatus } from '@prisma/client';

// Re-export Prisma StockStatus enum for consistency
export { StockStatus } from '@prisma/client';

export interface Asset {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  stock: number;
  minStock: number;
  price: number;
  status: PrismaStockStatus;
  createdAt: Date;
  updatedAt: Date;
  category?: Category;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  assets?: Asset[];
}

// Input types for creating/updating records
export interface CreateAssetInput {
  name: string;
  categoryId: string;
  stock: number;
  minStock: number;
  price: number;
}

export interface UpdateAssetInput {
  name?: string;
  categoryId?: string;
  stock?: number;
  minStock?: number;
  price?: number;
}

export interface CreateCategoryInput {
  name: string;
  description?: string;
}

export interface UpdateCategoryInput {
  name?: string;
  description?: string;
}

// Stock adjustment types
export interface StockAdjustment {
  assetId: string;
  previousStock: number;
  newStock: number;
  adjustmentAmount: number;
  reason?: string;
  timestamp: Date;
}

// Audit log types
export interface StockAuditLog {
  id: string;
  assetId: string;
  previousStock: number;
  newStock: number;
  adjustmentAmount: number;
  reason?: string;
  timestamp: Date;
  asset?: Asset;
}

export interface CreateStockAuditLogInput {
  assetId: string;
  previousStock: number;
  newStock: number;
  adjustmentAmount: number;
  reason?: string;
}