import { z } from 'zod'

// Common validation schemas
export const IdSchema = z.string().cuid()

export const PaginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
})

export const SearchSchema = z.object({
  query: z.string().optional(),
  category: z.string().optional(),
})

// Stock status enum validation - matching TypeScript enum
export const StockStatusSchema = z.enum(['optimal', 'low', 'critical'])

// Enhanced search and filter schema
export const SearchFiltersSchema = z.object({
  query: z.string().optional(),
  categoryIds: z.array(z.string().cuid()).optional(),
  stockStatus: z.array(StockStatusSchema).optional(),
  priceRange: z.object({
    min: z.number().min(0),
    max: z.number().min(0),
  }).optional(),
  stockRange: z.object({
    min: z.number().int().min(0),
    max: z.number().int().min(0),
  }).optional(),
})

// API Response schemas
export const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional(),
  message: z.string().optional(),
})

export const PaginatedResponseSchema = z.object({
  data: z.array(z.any()),
  pagination: z.object({
    page: z.number().int(),
    limit: z.number().int(),
    total: z.number().int(),
    totalPages: z.number().int(),
    hasNext: z.boolean(),
    hasPrev: z.boolean(),
  }),
})

// Validation error schema
export const ValidationErrorSchema = z.object({
  field: z.string(),
  message: z.string(),
  code: z.string(),
})

// Enhanced error response schema
export const ErrorResponseSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.array(ValidationErrorSchema).optional(),
  timestamp: z.string(),
})

// Success response schema
export const SuccessResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
})

// Bulk operation schemas
export const BulkDeleteSchema = z.object({
  ids: z.array(z.string().cuid()).min(1, 'At least one ID is required'),
})

export const BulkOperationResponseSchema = z.object({
  success: z.boolean(),
  processed: z.number().int(),
  failed: z.number().int(),
  errors: z.array(z.object({
    id: z.string(),
    error: z.string(),
  })).optional(),
})