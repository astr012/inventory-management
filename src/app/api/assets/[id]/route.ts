/**
 * Individual Asset API Routes
 * Handles operations on specific assets by ID
 */

import { NextRequest, NextResponse } from 'next/server';
import { AssetService } from '@/lib/database/services';
import { z } from 'zod';

// Validation schemas
const UpdateAssetSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long').optional(),
  categoryId: z.string().min(1, 'Category is required').optional(),
  stock: z.number().int().min(0, 'Stock cannot be negative').optional(),
  minStock: z.number().int().min(1, 'Minimum stock must be at least 1').optional(),
  price: z.number().positive('Price must be positive').optional(),
});

const ParamsSchema = z.object({
  id: z.string().min(1, 'Asset ID is required'),
});

/**
 * GET /api/assets/[id] - Get a specific asset by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const validatedParams = ParamsSchema.parse({ id });
    
    const asset = await AssetService.getAssetById(validatedParams.id);

    if (!asset) {
      return NextResponse.json(
        {
          success: false,
          error: 'Asset not found',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: asset,
    });
  } catch (error) {
    console.error('GET /api/assets/[id] error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid asset ID',
          details: error.issues,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch asset',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/assets/[id] - Update a specific asset
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const validatedParams = ParamsSchema.parse({ id });
    const body = await request.json();
    
    // Validate request body
    const validatedData = UpdateAssetSchema.parse(body);

    const asset = await AssetService.updateAsset(validatedParams.id, validatedData);

    return NextResponse.json({
      success: true,
      data: asset,
      message: 'Asset updated successfully',
    });
  } catch (error) {
    console.error('PUT /api/assets/[id] error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          details: error.issues,
        },
        { status: 400 }
      );
    }

    if (error instanceof Error && error.message.includes('not found')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Asset not found',
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update asset',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/assets/[id] - Delete a specific asset
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const validatedParams = ParamsSchema.parse({ id });
    
    await AssetService.deleteAsset(validatedParams.id);

    return NextResponse.json({
      success: true,
      message: 'Asset deleted successfully',
    });
  } catch (error) {
    console.error('DELETE /api/assets/[id] error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid asset ID',
          details: error.issues,
        },
        { status: 400 }
      );
    }

    if (error instanceof Error && error.message.includes('not found')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Asset not found',
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete asset',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}