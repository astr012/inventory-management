/**
 * API request and response types for AetherStock Inventory Management System
 * These types define the structure of data exchanged between client and server
 */

import { Asset, Category, StockStatus, UpdateAssetInput } from './database';

// Generic API response wrapper
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Pagination types
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Asset API types
export interface AssetListParams extends PaginationParams {
  search?: string;
  categoryId?: string;
  status?: StockStatus;
  minStock?: number;
  maxStock?: number;
}

export interface AssetResponse extends Asset {
  category: Category;
}

export interface AssetListResponse extends PaginatedResponse<AssetResponse> {}

// Category API types
export interface CategoryListParams extends PaginationParams {
  search?: string;
}

export interface CategoryResponse extends Category {
  assetCount?: number;
}

export interface CategoryListResponse extends PaginatedResponse<CategoryResponse> {}

// Analytics API types
export interface AnalyticsOverview {
  totalAssets: number;
  totalValue: number;
  lowStockCount: number;
  criticalStockCount: number;
  totalCategories: number;
  averageStockLevel: number;
  recentActivity: {
    assetsAdded: number;
    stockAdjustments: number;
    period: string;
  };
}

export interface StockTrend {
  date: string;
  totalStock: number;
  lowStockCount: number;
  criticalStockCount: number;
}

export interface CategoryBreakdown {
  categoryId: string;
  categoryName: string;
  assetCount: number;
  totalValue: number;
  averageStock: number;
}

export interface AnalyticsResponse {
  overview: AnalyticsOverview;
  trends: StockTrend[];
  categoryBreakdown: CategoryBreakdown[];
}

// Search and filter types
export interface SearchFilters {
  query?: string;
  categoryIds?: string[];
  stockStatus?: StockStatus[];
  priceRange?: {
    min: number;
    max: number;
  };
  stockRange?: {
    min: number;
    max: number;
  };
}

// Error response types
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: ValidationError[];
  timestamp: string;
}

// Bulk operations
export interface BulkUpdateAssetInput {
  assetIds: string[];
  updates: Partial<UpdateAssetInput>;
}

export interface BulkDeleteInput {
  ids: string[];
}

export interface BulkOperationResponse {
  success: boolean;
  processed: number;
  failed: number;
  errors?: Array<{
    id: string;
    error: string;
  }>;
}