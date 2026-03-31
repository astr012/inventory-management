/**
 * Component prop types for AetherStock Inventory Management System
 * These types define the props and state structures for React components
 */

import { ReactNode } from 'react';
import { Asset, Category, StockStatus } from './database';

// Base component props
export interface BaseComponentProps {
  className?: string;
  children?: ReactNode;
}

// UI Component Props
export interface ButtonProps extends BaseComponentProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

export interface InputProps extends BaseComponentProps {
  type?: 'text' | 'number' | 'email' | 'password' | 'search';
  placeholder?: string;
  value?: string | number;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  disabled?: boolean;
  error?: string;
  label?: string;
  required?: boolean;
}

export interface BadgeProps extends BaseComponentProps {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
}

export interface ModalProps extends BaseComponentProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface TableColumn<T = any> {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: T) => ReactNode;
  width?: string;
}

export interface TableProps<T = any> extends BaseComponentProps {
  data: T[];
  columns: TableColumn<T>[];
  loading?: boolean;
  emptyMessage?: string;
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  sortKey?: string;
  sortDirection?: 'asc' | 'desc';
}

// Feature Component Props
export interface AssetTableProps extends BaseComponentProps {
  assets: Asset[];
  categories: Category[];
  loading?: boolean;
  onStockUpdate: (assetId: string, newStock: number) => Promise<void>;
  onAssetSelect?: (asset: Asset) => void;
}

export interface AssetFormProps extends BaseComponentProps {
  asset?: Asset;
  categories: Category[];
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: AssetFormData) => void;
  loading?: boolean;
}

export interface AssetFormData {
  name: string;
  categoryId: string;
  stock: number;
  minStock: number;
  price: number;
}

export interface StatsGridProps extends BaseComponentProps {
  totalAssets: number;
  totalValue: number;
  lowStockCount: number;
  criticalStockCount: number;
  loading?: boolean;
}

export interface SearchBarProps extends BaseComponentProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onClear?: () => void;
}

export interface CategoryFilterProps extends BaseComponentProps {
  categories: Category[];
  selectedCategory?: string;
  onChange: (categoryId: string) => void;
  showAll?: boolean;
}

// Layout Component Props
export interface DashboardLayoutProps extends BaseComponentProps {
  title?: string;
  actions?: ReactNode;
}

export interface HeaderProps extends BaseComponentProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export interface NavigationProps extends BaseComponentProps {
  currentPath?: string;
}

// Hook return types
export interface UseAssetsReturn {
  assets: Asset[];
  loading: boolean;
  error: string | null;
  createAsset: (data: AssetFormData) => Promise<Asset>;
  updateAsset: (id: string, data: Partial<AssetFormData>) => Promise<Asset>;
  deleteAsset: (id: string) => Promise<void>;
  updateStock: (id: string, stock: number) => Promise<Asset>;
  refetch: () => Promise<void>;
}

export interface UseCategoriesReturn {
  categories: Category[];
  loading: boolean;
  error: string | null;
  createCategory: (data: { name: string; description?: string }) => Promise<Category>;
  updateCategory: (id: string, data: { name?: string; description?: string }) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;
  refetch: () => Promise<void>;
}

export interface UseSearchReturn {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (categoryId: string) => void;
  filteredAssets: Asset[];
  clearFilters: () => void;
}

export interface UseAnalyticsReturn {
  overview: {
    totalAssets: number;
    totalValue: number;
    lowStockCount: number;
    criticalStockCount: number;
  } | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

// Form validation types
export interface FormErrors {
  [key: string]: string | undefined;
}

export interface FormState<T> {
  data: T;
  errors: FormErrors;
  isSubmitting: boolean;
  isDirty: boolean;
}

// Status indicator types
export interface StatusConfig {
  label: string;
  color: string;
  bgColor: string;
  textColor: string;
}

export type StatusConfigMap = {
  [K in StockStatus]: StatusConfig;
};