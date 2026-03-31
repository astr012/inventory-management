/**
 * Individual Category API Routes
 * Handles operations on specific categories by ID
 */

import { NextRequest, NextResponse } from 'next/server';
import { CategoryService } from '@/lib/database/services';
import { z } from 'zod';

// Validation schemas
const UpdateCategorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(50, 'Name too long').optional(),
  description: z.string().max(200, 'Description too long').optional(),
});

const ParamsSchema = z.object({
  id: z.string().min(1, 'Category ID is required'),
});

/**
 * GET /api/categories/[id] - Get a specific category by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const validatedParams = ParamsSchema.parse({ id });
    
    const category = await CategoryService.getCategoryById(validatedParams.id);

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          error: 'Category not found',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error('GET /api/categories/[id] error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid category ID',
          details: error.issues,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch category',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/categories/[id] - Update a specific category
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
    const validatedData = UpdateCategorySchema.parse(body);

    const category = await CategoryService.updateCategory(validatedParams.id, validatedData);

    return NextResponse.json({
      success: true,
      data: category,
      message: 'Category updated successfully',
    });
  } catch (error) {
    console.error('PUT /api/categories/[id] error:', error);
    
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
          error: 'Category not found',
        },
        { status: 404 }
      );
    }

    if (error instanceof Error && error.message.includes('already exists')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Category name already exists',
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update category',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/categories/[id] - Delete a specific category
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const validatedParams = ParamsSchema.parse({ id });
    
    await CategoryService.deleteCategory(validatedParams.id);

    return NextResponse.json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    console.error('DELETE /api/categories/[id] error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid category ID',
          details: error.issues,
        },
        { status: 400 }
      );
    }

    if (error instanceof Error && error.message.includes('not found')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Category not found',
        },
        { status: 404 }
      );
    }

    if (error instanceof Error && error.message.includes('existing assets')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Cannot delete category with existing assets',
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete category',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}