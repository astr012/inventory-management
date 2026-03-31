/**
 * Stock Status Analytics API Route
 * Provides stock status distribution data
 */

import { NextRequest, NextResponse } from 'next/server';
import { AnalyticsService } from '@/lib/database/services';

/**
 * GET /api/analytics/stock-status - Get stock status distribution
 */
export async function GET(request: NextRequest) {
  try {
    const stockStatusDistribution = await AnalyticsService.getStockStatusDistribution();

    return NextResponse.json({
      success: true,
      data: stockStatusDistribution,
    });
  } catch (error) {
    console.error('GET /api/analytics/stock-status error:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch stock status distribution',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}