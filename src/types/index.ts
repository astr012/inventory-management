/**
 * Central type exports for AetherStock Inventory Management System
 * This file provides a single import point for all type definitions
 */

// Database types
export * from './database';

// API types
export * from './api';

// Component types
export * from './components';

// Re-export commonly used types for convenience
export type {
  Asset,
  Category,
  StockStatus,
  CreateAssetInput,
  UpdateAssetInput,
} from './database';

export type {
  ApiResponse,
  AssetResponse,
  CategoryResponse,
  AnalyticsOverview,
} from './api';

export type {
  AssetTableProps,
  AssetFormProps,
  AssetFormData,
  UseAssetsReturn,
  UseCategoriesReturn,
} from './components';