/**
 * Category database service layer
 * Provides CRUD operations for category management
 */

import { getDbClient } from '../client';
import type { 
  Category, 
  CreateCategoryInput, 
  UpdateCategoryInput 
} from '@/types/database';

export class CategoryService {
  /**
   * Create a new category
   */
  static async createCategory(data: CreateCategoryInput): Promise<Category> {
    const prisma = getDbClient();
    
    try {
      const category = await prisma.category.create({
        data,
        include: {
          assets: true,
        },
      });

      return this.mapPrismaCategoryToCategory(category);
    } catch (error) {
      if (error instanceof Error && error.message.includes('Unique constraint')) {
        throw new Error('Category name already exists');
      }
      throw new Error(`Failed to create category: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get category by ID
   */
  static async getCategoryById(id: string): Promise<Category | null> {
    const prisma = getDbClient();
    
    try {
      const category = await prisma.category.findUnique({
        where: { id },
        include: {
          assets: true,
        },
      });

      return category ? this.mapPrismaCategoryToCategory(category) : null;
    } catch (error) {
      throw new Error(`Failed to get category: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get all categories
   */
  static async getCategories(includeAssets = false): Promise<Category[]> {
    const prisma = getDbClient();
    
    try {
      const categories = await prisma.category.findMany({
        include: {
          assets: includeAssets,
        },
        orderBy: {
          name: 'asc',
        },
      });

      return categories.map(this.mapPrismaCategoryToCategory);
    } catch (error) {
      throw new Error(`Failed to get categories: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update category by ID
   */
  static async updateCategory(id: string, data: UpdateCategoryInput): Promise<Category> {
    const prisma = getDbClient();
    
    try {
      const updatedCategory = await prisma.category.update({
        where: { id },
        data,
        include: {
          assets: true,
        },
      });

      return this.mapPrismaCategoryToCategory(updatedCategory);
    } catch (error) {
      if (error instanceof Error && error.message.includes('Unique constraint')) {
        throw new Error('Category name already exists');
      }
      if (error instanceof Error && error.message.includes('Record to update not found')) {
        throw new Error('Category not found');
      }
      throw new Error(`Failed to update category: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Delete category by ID
   */
  static async deleteCategory(id: string): Promise<void> {
    const prisma = getDbClient();
    
    try {
      // Check if category has assets
      const category = await prisma.category.findUnique({
        where: { id },
        include: {
          assets: true,
        },
      });

      if (!category) {
        throw new Error('Category not found');
      }

      if (category.assets.length > 0) {
        throw new Error('Cannot delete category with existing assets');
      }

      await prisma.category.delete({
        where: { id },
      });
    } catch (error) {
      throw new Error(`Failed to delete category: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get category statistics
   */
  static async getCategoryStats(id: string): Promise<{
    totalAssets: number;
    totalValue: number;
    lowStockCount: number;
    criticalStockCount: number;
  }> {
    const prisma = getDbClient();
    
    try {
      const category = await prisma.category.findUnique({
        where: { id },
        include: {
          assets: true,
        },
      });

      if (!category) {
        throw new Error('Category not found');
      }

      const totalAssets = category.assets.length;
      const totalValue = category.assets.reduce((sum, asset) => sum + (Number(asset.price) * asset.stock), 0);
      const lowStockCount = category.assets.filter(asset => asset.status === 'LOW').length;
      const criticalStockCount = category.assets.filter(asset => asset.status === 'CRITICAL').length;

      return {
        totalAssets,
        totalValue,
        lowStockCount,
        criticalStockCount,
      };
    } catch (error) {
      throw new Error(`Failed to get category stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Map Prisma category to application Category type
   */
  private static mapPrismaCategoryToCategory(prismaCategory: any): Category {
    return {
      id: prismaCategory.id,
      name: prismaCategory.name,
      description: prismaCategory.description,
      createdAt: prismaCategory.createdAt,
      updatedAt: prismaCategory.updatedAt,
      assets: prismaCategory.assets ? prismaCategory.assets.map((asset: any) => ({
        id: asset.id,
        name: asset.name,
        sku: asset.sku,
        categoryId: asset.categoryId,
        stock: asset.stock,
        minStock: asset.minStock,
        price: Number(asset.price),
        status: asset.status,
        createdAt: asset.createdAt,
        updatedAt: asset.updatedAt,
      })) : undefined,
    };
  }
}