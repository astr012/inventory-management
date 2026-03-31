/**
 * AssetForm Component Tests
 * Basic tests to verify the component functionality
 */

import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AssetForm } from './AssetForm';
import { Asset, Category, StockStatus } from '@/types';

// Mock the hooks
vi.mock('@/hooks/useCategories', () => ({
  useCategories: () => ({
    categories: mockCategories,
    loading: false,
    error: null,
  }),
}));

vi.mock('@/hooks/useAssets', () => ({
  useAssets: () => ({
    createAsset: vi.fn().mockResolvedValue(mockAsset),
    updateAsset: vi.fn().mockResolvedValue(mockAsset),
  }),
}));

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

const mockAsset: Asset = {
  id: '1',
  name: 'MacBook Pro M3',
  sku: 'HAR-MAC-1234',
  categoryId: '1',
  stock: 42,
  minStock: 10,
  price: 3499,
  status: StockStatus.OPTIMAL,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockProps = {
  isOpen: true,
  onClose: vi.fn(),
  onSuccess: vi.fn(),
};

describe('AssetForm', () => {
  test('renders create form when no asset provided', () => {
    render(<AssetForm {...mockProps} />);

    expect(screen.getByText('Add New Asset')).toBeInTheDocument();
    expect(screen.getByText('Create a new inventory asset')).toBeInTheDocument();
    expect(screen.getByLabelText('Asset Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toBeInTheDocument();
    expect(screen.getByLabelText('Current Stock')).toBeInTheDocument();
    expect(screen.getByLabelText('Minimum Stock Level')).toBeInTheDocument();
    expect(screen.getByLabelText('Unit Price')).toBeInTheDocument();
    expect(screen.getByText('Create Asset')).toBeInTheDocument();
  });

  test('renders edit form when asset provided', () => {
    render(<AssetForm {...mockProps} asset={mockAsset} />);

    expect(screen.getByText('Edit Asset')).toBeInTheDocument();
    expect(screen.getByText('Update asset information')).toBeInTheDocument();
    expect(screen.getByDisplayValue('MacBook Pro M3')).toBeInTheDocument();
    expect(screen.getByDisplayValue('42')).toBeInTheDocument();
    expect(screen.getByDisplayValue('10')).toBeInTheDocument();
    expect(screen.getByDisplayValue('3499')).toBeInTheDocument();
    expect(screen.getByText('Update Asset')).toBeInTheDocument();
  });

  test('shows SKU preview in create mode', async () => {
    render(<AssetForm {...mockProps} />);

    const nameInput = screen.getByLabelText('Asset Name');
    const categoryButton = screen.getByText('Select a category');

    // Fill in name
    fireEvent.change(nameInput, { target: { value: 'MacBook Pro' } });

    // Select category
    fireEvent.click(categoryButton);
    await waitFor(() => {
      expect(screen.getByText('Hardware')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Hardware'));

    // Check if SKU is generated
    await waitFor(() => {
      expect(screen.getByText('Generated SKU')).toBeInTheDocument();
      // SKU should follow pattern: HAR-MAC-XXXX
      const skuElement = screen.getByText(/HAR-MAC-\d{4}/);
      expect(skuElement).toBeInTheDocument();
    });
  });

  test('shows existing SKU in edit mode', () => {
    render(<AssetForm {...mockProps} asset={mockAsset} />);

    expect(screen.getByText('SKU')).toBeInTheDocument();
    expect(screen.getByText('HAR-MAC-1234')).toBeInTheDocument();
  });

  test('validates required fields', async () => {
    render(<AssetForm {...mockProps} />);

    const submitButton = screen.getByText('Create Asset');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Asset name is required')).toBeInTheDocument();
      expect(screen.getByText('Please select a category')).toBeInTheDocument();
    });
  });

  test('calls onClose when cancel button clicked', () => {
    const onClose = vi.fn();
    render(<AssetForm {...mockProps} onClose={onClose} />);

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    expect(onClose).toHaveBeenCalled();
  });

  test('does not render when isOpen is false', () => {
    render(<AssetForm {...mockProps} isOpen={false} />);

    expect(screen.queryByText('Add New Asset')).not.toBeInTheDocument();
  });
});