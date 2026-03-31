import { StockStatus } from '../../types/database'

// Stock status thresholds
export const STOCK_THRESHOLDS = {
  CRITICAL_PERCENTAGE: 0.1, // 10% of minimum stock
  LOW_PERCENTAGE: 0.5, // 50% of minimum stock
} as const

// Stock status definitions (updated to match TypeScript enum)
export const STOCK_STATUS = {
  OPTIMAL: 'optimal' as StockStatus,
  LOW: 'low' as StockStatus,
  CRITICAL: 'critical' as StockStatus,
} as const

// Default pagination settings
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const

// API response codes
export const API_CODES = {
  SUCCESS: 'SUCCESS',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  DUPLICATE_ERROR: 'DUPLICATE_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  RATE_LIMITED: 'RATE_LIMITED',
} as const

// Default categories for initial setup
export const DEFAULT_CATEGORIES = [
  {
    name: 'Hardware',
    description: 'Computer hardware and electronic components',
  },
  {
    name: 'Peripherals',
    description: 'Input devices, monitors, and accessories',
  },
  {
    name: 'Software',
    description: 'Software licenses and digital products',
  },
  {
    name: 'Office Supplies',
    description: 'General office and administrative supplies',
  },
  {
    name: 'Networking',
    description: 'Network equipment and infrastructure',
  },
  {
    name: 'Storage',
    description: 'Data storage devices and media',
  },
] as const

// Currency settings
export const CURRENCY = {
  DEFAULT: 'USD',
  SYMBOL: '$',
  LOCALE: 'en-US',
} as const

// Date formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  INPUT: 'yyyy-MM-dd',
  TIMESTAMP: 'yyyy-MM-dd HH:mm:ss',
  RELATIVE_SHORT: 'short',
  RELATIVE_LONG: 'long',
} as const

// UI Constants
export const UI_CONSTANTS = {
  DEBOUNCE_DELAY: 300, // milliseconds for search debouncing
  ANIMATION_DURATION: 200, // milliseconds for UI animations
  TOAST_DURATION: 5000, // milliseconds for toast notifications
  MODAL_Z_INDEX: 1000,
  DROPDOWN_Z_INDEX: 100,
} as const

// Form validation constants
export const VALIDATION_LIMITS = {
  ASSET_NAME_MIN: 1,
  ASSET_NAME_MAX: 255,
  CATEGORY_NAME_MIN: 1,
  CATEGORY_NAME_MAX: 100,
  DESCRIPTION_MAX: 500,
  SKU_MIN: 3,
  SKU_MAX: 20,
  PRICE_MIN: 0.01,
  PRICE_MAX: 999999.99,
  STOCK_MIN: 0,
  STOCK_MAX: 999999,
} as const

// Analytics constants
export const ANALYTICS_PERIODS = {
  WEEK: '7d',
  MONTH: '30d',
  QUARTER: '90d',
  YEAR: '1y',
} as const

// Search and filtering constants
export const SEARCH_CONSTANTS = {
  MIN_SEARCH_LENGTH: 2,
  MAX_SUGGESTIONS: 5,
  SEARCH_DEBOUNCE: 300,
} as const

// Asset status colors and configurations
export const STATUS_CONFIGS = {
  [STOCK_STATUS.OPTIMAL]: {
    label: 'Optimal',
    color: 'green',
    bgColor: 'bg-green-100',
    textColor: 'text-green-800',
    borderColor: 'border-green-200',
    icon: '✓',
  },
  [STOCK_STATUS.LOW]: {
    label: 'Low Stock',
    color: 'yellow',
    bgColor: 'bg-yellow-100',
    textColor: 'text-yellow-800',
    borderColor: 'border-yellow-200',
    icon: '⚠',
  },
  [STOCK_STATUS.CRITICAL]: {
    label: 'Critical',
    color: 'red',
    bgColor: 'bg-red-100',
    textColor: 'text-red-800',
    borderColor: 'border-red-200',
    icon: '⚠',
  },
} as const

// API endpoints
export const API_ENDPOINTS = {
  ASSETS: '/api/assets',
  CATEGORIES: '/api/categories',
  ANALYTICS: '/api/analytics',
  SEARCH: '/api/search',
} as const

// Local storage keys
export const STORAGE_KEYS = {
  SEARCH_HISTORY: 'aetherstock_search_history',
  USER_PREFERENCES: 'aetherstock_preferences',
  FILTER_STATE: 'aetherstock_filters',
} as const

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network connection failed. Please check your internet connection.',
  SERVER_ERROR: 'Server error occurred. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  NOT_FOUND: 'The requested item was not found.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  DUPLICATE_SKU: 'An asset with this SKU already exists.',
  INSUFFICIENT_STOCK: 'Insufficient stock for this operation.',
} as const

// Success messages
export const SUCCESS_MESSAGES = {
  ASSET_CREATED: 'Asset created successfully',
  ASSET_UPDATED: 'Asset updated successfully',
  ASSET_DELETED: 'Asset deleted successfully',
  STOCK_UPDATED: 'Stock level updated successfully',
  CATEGORY_CREATED: 'Category created successfully',
  CATEGORY_UPDATED: 'Category updated successfully',
  CATEGORY_DELETED: 'Category deleted successfully',
} as const