/**
 * AssetTable Component Tests
 * Basic tests to verify the component functionality
 */

import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AssetTable } from './AssetTable';
import { Asset, Category, StockStatus } from '@/types';

// Mock data for testing
const mockCategories: Category[] = [
  {
    id: '1',
    name: 'Hardware',
    description: 'Computer hardware',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    name: 'Peripherals',
    description: 'Computer peripherals',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const mockAssets: Asset[] = [
  {
    id: '1',
    name: 'MacBook Pro M3',
    sku: 'MBP-001',
    categoryId: '1',
    stock: 42,
    minStock: 10,
    price: 3499,
    status: StockStatus.OPTIMAL,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    name: 'Studio Display',
    sku: 'SD-001',
    categoryId: '2',
    stock: 5,
    minStock: 15,
    price: 1899,
    status: StockStatus.CRITICAL,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const mockOnStockUpdate = async (assetId: string, newStock: number) => {
  console.log(`Updating asset ${assetId} stock to ${newStock}`);
};

describe('AssetTable', () => {
  test('renders asset table with data', () => {
    render(
      <AssetTable
        assets={mockAssets}
        categories={mockCategories}
        onStockUpdate={mockOnStockUpdate}
      />
    );

    // Check if table headers are rendered
    expect(screen.getByText('Product Name')).toBeInTheDocument();
    expect(screen.getByText('Category')).toBeInTheDocument();
    expect(screen.getByText('Stock Level')).toBeInTheDocument();
    expect(screen.getByText('Health Status')).toBeInTheDocument();
    expect(screen.getByText('MSRP')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();

    // Check if asset data is rendered
    expect(screen.getByText('MacBook Pro M3')).toBeInTheDocument();
    expect(screen.getByText('Studio Display')).toBeInTheDocument();
    expect(screen.getByText('MBP-001')).toBeInTheDocument();
    expect(screen.getByText('SD-001')).toBeInTheDocument();
  });

  test('renders search input', () => {
    render(
      <AssetTable
        assets={mockAssets}
        categories={mockCategories}
        onStockUpdate={mockOnStockUpdate}
      />
    );

    const searchInput = screen.getByPlaceholderText('Search assets by name or SKU...');
    expect(searchInput).toBeInTheDocument();
  });

  test('renders category filters', () => {
    render(
      <AssetTable
        assets={mockAssets}
        categories={mockCategories}
        onStockUpdate={mockOnStockUpdate}
      />
    );

    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getAllByText('Hardware')).toHaveLength(2); // One in filter, one in table
    expect(screen.getAllByText('Peripherals')).toHaveLength(2); // One in filter, one in table
  });

  test('shows empty state when no assets', () => {
    render(
      <AssetTable
        assets={[]}
        categories={mockCategories}
        onStockUpdate={mockOnStockUpdate}
      />
    );

    expect(screen.getByText('No results found')).toBeInTheDocument();
    expect(screen.getByText('No assets available in the inventory.')).toBeInTheDocument();
  });
});