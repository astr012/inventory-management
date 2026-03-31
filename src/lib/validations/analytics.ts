import { z } from 'zod'

// Analytics overview response schema
export const AnalyticsOverviewSchema = z.object({
  totalAssets: z.number().int().min(0),
  totalValue: z.number().min(0),
  lowStockCount: z.number().int().min(0),
  criticalStockCount: z.number().int().min(0),
  totalCategories: z.number().int().min(0),
  averageStockLevel: z.number().min(0),
  recentActivity: z.object({
    assetsAdded: z.number().int().min(0),
    stockAdjustments: z.number().int().min(0),
    period: z.string(),
  }),
})

// Stock trend data schema
export const StockTrendSchema = z.object({
  date: z.string(),
  totalStock: z.number().int().min(0),
  lowStockCount: z.number().int().min(0),
  criticalStockCount: z.number().int().min(0),
})

// Category breakdown schema
export const CategoryBreakdownSchema = z.object({
  categoryId: z.string().cuid(),
  categoryName: z.string(),
  assetCount: z.number().int().min(0),
  totalValue: z.number().min(0),
  averageStock: z.number().min(0),
})

// Complete analytics response schema
export const AnalyticsResponseSchema = z.object({
  overview: AnalyticsOverviewSchema,
  trends: z.array(StockTrendSchema),
  categoryBreakdown: z.array(CategoryBreakdownSchema),
})

// Analytics query parameters schema
export const AnalyticsQuerySchema = z.object({
  period: z.enum(['7d', '30d', '90d', '1y']).default('30d'),
  categoryId: z.string().cuid().optional(),
  includeInactive: z.boolean().default(false),
})