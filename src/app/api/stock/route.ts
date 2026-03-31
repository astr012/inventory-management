/**
 * Stock management API routes
 * Handles bulk stock operations and system-wide stock management
 */

import { NextRequest, NextResponse } from 'next/server';
import { StockService } from '@/lib/database/services';

/**
 * Get recent stock adjustments across all assets
 * GET /api/stock?limit=100
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');

    const recentAdjustments = await StockService.getRecentStockAdjustments(limit);

    return NextResponse.json({
      success: true,
      data: recentAdjustments,
    });
  } catch (error) {
    console.error('Recent adjustments fetch error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch recent adjustments',
      },
      { status: 500 }
    );
  }
}

/**
 * Recalculate status for all assets
 * POST /api/stock/recalculate
 */
export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'recalculate') {
      const updatedCount = await StockService.recalculateAllAssetStatuses();

      return NextResponse.json({
        success: true,
        data: {
          updatedCount,
          message: `Updated status for ${updatedCount} assets`,
        },
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Invalid action. Use ?action=recalculate',
      },
      { status: 400 }
    );
  } catch (error) {
    console.error('Status recalculation error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to recalculate statuses',
      },
      { status: 500 }
    );
  }
}