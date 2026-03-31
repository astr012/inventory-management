/**
 * Category Analytics API Route
 * Provides analytics data broken down by category
 */

import { NextRequest, NextResponse } from 'next/server';
import { AnalyticsService } from '@/lib/database/services';

/**
 * GET /api/analytics/categories - Get analytics data by category
 */
export async function GET(request: NextRequest) {
  try {
    const categoryAnalytics = await AnalyticsService.getCategoryAnalytics();

    return NextResponse.json({
      success: true,
      data: categoryAnalytics,
    });
  } catch (error) {
    console.error('GET /api/analytics/categories error:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch category analytics',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}