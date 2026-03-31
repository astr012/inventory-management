/**
 * AssetTable Component
 * 
 * A comprehensive table component for displaying and managing inventory assets.
 * Features:
 * - Real-time search with debouncing
 * - Category filtering
 * - Stock level adjustment controls
 * - Responsive design with Apple-inspired styling
 * 
 * Requirements: 3.1, 3.2, 2.1
 */

import React, { useState, useMemo } from 'react';
import { 
  Package, 
  Search, 
  Filter,
  MoreHorizontal,
  ArrowUpRight, 
  ArrowDownRight,
} from 'lucide-react';

import { Asset, Category } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useDebounce } from '@/hooks/useDebounce';
import { searchAssets, filterAssetsByCategory } from '@/lib/utils/search';
import { UI_CONSTANTS } from '@/lib/constants';

export interface AssetTableProps {
  assets: Asset[];
  categories: Category[];
  loading?: boolean;
  onStockUpdate: (assetId: string, newStock: number) => Promise<void>;
  onAssetSelect?: (asset: Asset) => void;
  className?: string;
}

export function AssetTable({
  assets,
  categories,
  loading = false,
  onStockUpdate,
  onAssetSelect,
  className = '',
}: AssetTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [updatingStock, setUpdatingStock] = useState<string | null>(null);

  // Debounce search query for better performance
  const debouncedSearchQuery = useDebounce(searchQuery, UI_CONSTANTS.DEBOUNCE_DELAY);

  // Create category options including "All"
  const categoryOptions = useMemo(() => {
    return ['All', ...categories.map(cat => cat.name)];
  }, [categories]);

  // Filter and search assets
  const filteredAssets = useMemo(() => {
    let result = [...assets];

    // Apply search filter
    if (debouncedSearchQuery.trim()) {
      result = searchAssets(result, debouncedSearchQuery);
    }

    // Apply category filter
    if (selectedCategory !== 'All') {
      const selectedCategoryId = categories.find(cat => cat.name === selectedCategory)?.id;
      if (selectedCategoryId) {
        result = filterAssetsByCategory(result, selectedCategoryId);
      }
    }

    return result;
  }, [assets, debouncedSearchQuery, selectedCategory, categories]);

  // Handle stock adjustment
  const handleStockAdjustment = async (assetId: string, delta: number) => {
    const asset = assets.find(a => a.id === assetId);
    if (!asset) return;

    const newStock = Math.max(0, asset.stock + delta);
    
    setUpdatingStock(assetId);
    try {
      await onStockUpdate(assetId, newStock);
    } catch (error) {
      console.error('Failed to update stock:', error);
    } finally {
      setUpdatingStock(null);
    }
  };

  // Get category name by ID
  const getCategoryName = (categoryId: string) => {
    return categories.find(cat => cat.id === categoryId)?.name || 'Unknown';
  };

  return (
    <div className={`bg-white border border-[#E5E5E7] rounded-[32px] overflow-hidden shadow-[0_2px_40px_rgba(0,0,0,0.03)] ${className}`}>
      {/* Search and Filter Header */}
      <div className="p-6 border-b border-[#F2F2F7] bg-[#FBFBFC]">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md group">
            <Search 
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#86868B] group-focus-within:text-[#0071E3] transition-colors" 
              size={17} 
            />
            <input 
              type="text" 
              placeholder="Search assets by name or SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#D2D2D7] rounded-2xl py-3 pl-11 pr-4 text-[15px] outline-none focus:ring-4 focus:ring-[#0071E3]/5 focus:border-[#0071E3] transition-all"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-[#86868B]" />
            <div className="flex gap-2 p-1 bg-[#E5E5E7]/50 rounded-2xl">
              {categoryOptions.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-xl text-[13px] font-semibold tracking-tight transition-all ${
                    selectedCategory === category 
                    ? 'bg-white text-[#1D1D1F] shadow-sm scale-[1.02]' 
                    : 'text-[#86868B] hover:text-[#1D1D1F]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="mt-4 flex items-center justify-between text-sm text-[#86868B]">
          <span>
            Showing {filteredAssets.length} of {assets.length} assets
            {debouncedSearchQuery && ` for "${debouncedSearchQuery}"`}
            {selectedCategory !== 'All' && ` in ${selectedCategory}`}
          </span>
          {(debouncedSearchQuery || selectedCategory !== 'All') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="text-[#0071E3] hover:text-[#0077ED] font-medium"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#FBFBFC] border-b border-[#E5E5E7] text-[#86868B] text-[11px] font-bold uppercase tracking-[0.15em]">
              <th className="px-8 py-5">Product Name</th>
              <th className="px-8 py-5">Category</th>
              <th className="px-8 py-5">Stock Level</th>
              <th className="px-8 py-5">Health Status</th>
              <th className="px-8 py-5">MSRP</th>
              <th className="px-8 py-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2F2F7]">
            {loading ? (
              // Loading skeleton
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#F5F5F7]" />
                      <div>
                        <div className="h-4 bg-[#F5F5F7] rounded w-32 mb-2" />
                        <div className="h-3 bg-[#F5F5F7] rounded w-20" />
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="h-4 bg-[#F5F5F7] rounded w-20" />
                  </td>
                  <td className="px-8 py-6">
                    <div className="h-4 bg-[#F5F5F7] rounded w-12" />
                  </td>
                  <td className="px-8 py-6">
                    <div className="h-6 bg-[#F5F5F7] rounded-full w-16" />
                  </td>
                  <td className="px-8 py-6">
                    <div className="h-4 bg-[#F5F5F7] rounded w-16" />
                  </td>
                  <td className="px-8 py-6">
                    <div className="h-8 w-8 bg-[#F5F5F7] rounded-xl ml-auto" />
                  </td>
                </tr>
              ))
            ) : filteredAssets.length > 0 ? (
              filteredAssets.map((asset) => (
                <tr 
                  key={asset.id} 
                  className="hover:bg-[#FBFBFC] transition-all group/row cursor-default"
                  onClick={() => onAssetSelect?.(asset)}
                >
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#F5F5F7] border border-[#E5E5E7] flex items-center justify-center text-[#1D1D1F] transition-all group-hover/row:scale-110 group-hover/row:shadow-md">
                        <Package size={22} strokeWidth={1.5} />
                      </div>
                      <div>
                        <p className="font-semibold text-[#1D1D1F] text-[16px] tracking-tight">
                          {asset.name}
                        </p>
                        <p className="text-[#86868B] text-[12px] font-medium uppercase tracking-widest">
                          {asset.sku}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="text-[#86868B] text-[14px] font-medium">
                      {getCategoryName(asset.categoryId)}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <span className="text-[17px] font-bold text-[#1D1D1F] tabular-nums">
                        {asset.stock}
                      </span>
                      <div className="flex items-center gap-1 opacity-0 group-hover/row:opacity-100 transition-all translate-x-2 group-hover/row:translate-x-0">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStockAdjustment(asset.id, -1);
                          }}
                          disabled={updatingStock === asset.id}
                          className="w-8 h-8 flex items-center justify-center rounded-xl bg-white border border-[#D2D2D7] hover:bg-[#FFE5E5] hover:text-[#C5221F] hover:border-[#C5221F]/30 transition-all active:scale-90 disabled:opacity-50"
                        >
                          <ArrowDownRight size={14} />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStockAdjustment(asset.id, 1);
                          }}
                          disabled={updatingStock === asset.id}
                          className="w-8 h-8 flex items-center justify-center rounded-xl bg-white border border-[#D2D2D7] hover:bg-[#E3F9E5] hover:text-[#1D7A27] hover:border-[#1D7A27]/30 transition-all active:scale-90 disabled:opacity-50"
                        >
                          <ArrowUpRight size={14} />
                        </button>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <Badge variant={asset.status.toLowerCase() as 'optimal' | 'low' | 'critical'}>
                      {asset.status.toLowerCase()}
                    </Badge>
                  </td>
                  <td className="px-8 py-6">
                    <span className="text-[16px] font-bold text-[#1D1D1F] tracking-tight tabular-nums">
                      ${asset.price.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle more actions menu
                      }}
                      className="p-2.5 text-[#86868B] hover:bg-gray-100 rounded-xl transition-all hover:text-[#1D1D1F] active:scale-90"
                    >
                      <MoreHorizontal size={20} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              // Empty state
              <tr>
                <td colSpan={6} className="py-24 text-center">
                  <div className="inline-flex w-16 h-16 bg-[#F5F5F7] rounded-full items-center justify-center mb-4 text-[#86868B]">
                    <Search size={28} />
                  </div>
                  <h3 className="text-lg font-semibold text-[#1D1D1F]">No results found</h3>
                  <p className="text-[#86868B] text-[15px] mt-1">
                    {debouncedSearchQuery || selectedCategory !== 'All' 
                      ? 'Try adjusting your search or filter criteria.'
                      : 'No assets available in the inventory.'
                    }
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}