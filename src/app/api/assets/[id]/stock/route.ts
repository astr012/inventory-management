/**
 * Stock management API routes
 * Handles stock level updates and adjustments with audit trail
 */

import { NextRequest, NextResponse } from 'next/server';
import { StockService } from '@/lib/database/services';
import { z } from 'zod';

// Validation schema for stock updates
const StockUpdateSchema = z.object({
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  reason: z.string().optional(),
});

// Validation schema for stock adjustments
const StockAdjustmentSchema = z.object({
  adjustment: z.number().int(),
  reason: z.string().optional(),
});

/**
 * Update stock level to a specific value
 * PATCH /api/assets/[id]/stock
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { stock, reason } = StockUpdateSchema.parse(body);

    const updatedAsset = await StockService.updateStockLevel(
      id,
      stock,
      reason
    );

    return NextResponse.json({
      success: true,
      data: updatedAsset,
    });
  } catch (error) {
    console.error('Stock update error:', error);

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

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update stock',
      },
      { status: 500 }
    );
  }
}

/**
 * Adjust stock level by a specific amount
 * POST /api/assets/[id]/stock
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { adjustment, reason } = StockAdjustmentSchema.parse(body);

    const updatedAsset = await StockService.adjustStockLevel(
      id,
      adjustment,
      reason
    );

    return NextResponse.json({
      success: true,
      data: updatedAsset,
    });
  } catch (error) {
    console.error('Stock adjustment error:', error);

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

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to adjust stock',
      },
      { status: 500 }
    );
  }
}

/**
 * Get audit trail for an asset
 * GET /api/assets/[id]/stock
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');

    const auditTrail = await StockService.getAssetAuditTrail(id, limit);

    return NextResponse.json({
      success: true,
      data: auditTrail,
    });
  } catch (error) {
    console.error('Audit trail fetch error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch audit trail',
      },
      { status: 500 }
    );
  }
}