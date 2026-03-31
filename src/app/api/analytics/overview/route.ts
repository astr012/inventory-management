/**
 * Analytics Overview API Route
 * Provides dashboard statistics and metrics
 */

import { NextRequest, NextResponse } from 'next/server';
import { AnalyticsService } from '@/lib/database/services';

/**
 * GET /api/analytics/overview - Get comprehensive analytics overview
 */
export async function GET(request: NextRequest) {
  try {
    const overview = await AnalyticsService.getOverview();

    return NextResponse.json({
      success: true,
      data: overview,
    });
  } catch (error) {
    console.error('GET /api/analytics/overview error:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch analytics overview',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}