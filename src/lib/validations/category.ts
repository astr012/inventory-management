import { z } from 'zod'
import { PaginationSchema } from './common'

// Category creation schema
export const CreateCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(100, 'Category name too long'),
  description: z.string().max(500, 'Description too long').optional(),
})

// Category update schema
export const UpdateCategorySchema = z.object({
  id: z.string().cuid('Invalid category ID'),
  name: z.string().min(1, 'Category name is required').max(100, 'Category name too long').optional(),
  description: z.string().max(500, 'Description too long').optional(),
})

// Category query schema
export const CategoryQuerySchema = PaginationSchema.extend({
  search: z.string().optional(),
})

// Category response schema
export const CategorySchema = z.object({
  id: z.string().cuid(),
  name: z.string(),
  description: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
  _count: z.object({
    assets: z.number().int(),
  }).optional(),
  assetCount: z.number().int().optional(),
})

// Category form validation schema (for frontend forms)
export const CategoryFormSchema = z.object({
  name: z.string().min(1, 'Category name is required').max(100, 'Category name too long'),
  description: z.string().max(500, 'Description too long').optional(),
})