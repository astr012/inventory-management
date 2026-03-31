/**
 * Assets API Routes
 * Handles CRUD operations for assets
 */

import { NextRequest, NextResponse } from 'next/server';
import { AssetService } from '@/lib/database/services';
import { StockStatus, CreateAssetInput } from '@/types/database';
import { z } from 'zod';
import { 
  handleApiRouteError, 
  validateRequestBody, 
  validateQuery, 
  createSuccessResponse,
  withErrorHandler 
} from '@/lib/utils/api-error-handler';

// Validation schemas
const CreateAssetSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  categoryId: z.string().min(1, 'Category is required'),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  minStock: z.number().int().min(1, 'Minimum stock must be at least 1'),
  price: z.number().positive('Price must be positive'),
});

const GetAssetsQuerySchema = z.object({
  categoryId: z.string().optional(),
  status: z.enum(['OPTIMAL', 'LOW', 'CRITICAL']).optional(),
  search: z.string().optional(),
});

/**
 * GET /api/assets - Get all assets with optional filtering
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const queryParams = validateQuery(searchParams, GetAssetsQuerySchema) as {
    categoryId?: string;
    status?: StockStatus;
    search?: string;
  };

  const assets = await AssetService.getAssets(queryParams);

  return createSuccessResponse({
    assets,
    count: assets.length,
  });
}, 'GET /api/assets');

/**
 * POST /api/assets - Create a new asset
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const validatedData = await validateRequestBody(request, CreateAssetSchema) as CreateAssetInput;
  const asset = await AssetService.createAsset(validatedData);

  return createSuccessResponse(asset, 'Asset created successfully', 201);
}, 'POST /api/assets');