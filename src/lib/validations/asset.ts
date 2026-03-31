import { z } from 'zod'
import { StockStatusSchema, PaginationSchema } from './common'

// Asset creation schema
export const CreateAssetSchema = z.object({
  name: z.string().min(1, 'Asset name is required').max(255, 'Asset name too long'),
  categoryId: z.string().cuid('Invalid category ID'),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  minStock: z.number().int().min(0, 'Minimum stock cannot be negative'),
  price: z.number().positive('Price must be positive'),
})

// Asset update schema (all fields optional except ID)
export const UpdateAssetSchema = z.object({
  id: z.string().cuid('Invalid asset ID'),
  name: z.string().min(1, 'Asset name is required').max(255, 'Asset name too long').optional(),
  categoryId: z.string().cuid('Invalid category ID').optional(),
  stock: z.number().int().min(0, 'Stock cannot be negative').optional(),
  minStock: z.number().int().min(0, 'Minimum stock cannot be negative').optional(),
  price: z.number().positive('Price must be positive').optional(),
  status: StockStatusSchema.optional(),
})

// Stock adjustment schema
export const StockAdjustmentSchema = z.object({
  id: z.string().cuid('Invalid asset ID'),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  reason: z.string().max(500, 'Reason too long').optional(),
})

// Asset query schema with enhanced filtering
export const AssetQuerySchema = PaginationSchema.extend({
  search: z.string().optional(),
  categoryId: z.string().cuid().optional(),
  status: StockStatusSchema.optional(),
  minStock: z.number().int().min(0).optional(),
  maxStock: z.number().int().min(0).optional(),
})

// Asset response schema
export const AssetSchema = z.object({
  id: z.string().cuid(),
  name: z.string(),
  sku: z.string(),
  categoryId: z.string().cuid(),
  stock: z.number().int(),
  minStock: z.number().int(),
  price: z.number(),
  status: StockStatusSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
  category: z.object({
    id: z.string().cuid(),
    name: z.string(),
    description: z.string().nullable(),
  }).optional(),
})

// Bulk update schema
export const BulkUpdateAssetSchema = z.object({
  assetIds: z.array(z.string().cuid()).min(1, 'At least one asset ID is required'),
  updates: UpdateAssetSchema.omit({ id: true }),
})

// Asset form validation schema (for frontend forms)
export const AssetFormSchema = z.object({
  name: z.string().min(1, 'Asset name is required').max(255, 'Asset name too long'),
  categoryId: z.string().min(1, 'Please select a category'),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  minStock: z.number().int().min(0, 'Minimum stock cannot be negative'),
  price: z.number().positive('Price must be positive'),
}).refine((data) => data.stock >= 0 && data.minStock >= 0, {
  message: 'Stock values must be non-negative',
}).refine((data) => data.minStock <= data.stock || data.stock === 0, {
  message: 'Minimum stock should not exceed current stock (unless stock is 0)',
  path: ['minStock'],
})