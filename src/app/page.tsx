'use client';

import React, { useState, useCallback } from 'react';
import { Plus, History } from 'lucide-react';

// Components
import { DashboardLayout } from '@/components/layout';
import { AssetTable, AssetForm } from '@/components/features/inventory';
import { StatsGrid } from '@/components/features/analytics';
import { Button } from '@/components/ui';

// Hooks
import { useAssets } from '@/hooks/useAssets';
import { useCategories } from '@/hooks/useCategories';
import { useAnalytics } from '@/hooks/useAnalytics';

// Types
import { Asset } from '@/types';

export default function InventoryPage() {
  // State management
  const [isAssetFormOpen, setIsAssetFormOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | undefined>(undefined);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Data hooks
  const { 
    assets, 
    loading: assetsLoading, 
    error: assetsError, 
    updateStock, 
    refetch: refetchAssets 
  } = useAssets();

  const { 
    categories, 
    loading: categoriesLoading, 
    error: categoriesError 
  } = useCategories();

  const { 
    overview, 
    loading: analyticsLoading, 
    error: analyticsError, 
    refetch: refetchAnalytics 
  } = useAnalytics({ assets, categories });

  // Event handlers
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        refetchAssets(),
        refetchAnalytics()
      ]);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, [refetchAssets, refetchAnalytics]);

  const handleStockUpdate = useCallback(async (assetId: string, newStock: number) => {
    try {
      await updateStock(assetId, newStock);
      // Analytics will automatically update due to the useAnalytics dependency on assets
    } catch (error) {
      console.error('Error updating stock:', error);
      throw error; // Re-throw to let AssetTable handle the error display
    }
  }, [updateStock]);

  const handleAssetSelect = useCallback((asset: Asset) => {
    setSelectedAsset(asset);
    setIsAssetFormOpen(true);
  }, []);

  const handleAssetFormSuccess = useCallback((asset: Asset) => {
    // Data will automatically refresh due to the hooks
    setSelectedAsset(undefined);
  }, []);

  const handleNewAsset = useCallback(() => {
    setSelectedAsset(undefined);
    setIsAssetFormOpen(true);
  }, []);

  const handleCloseAssetForm = useCallback(() => {
    setIsAssetFormOpen(false);
    setSelectedAsset(undefined);
  }, []);

  // Loading state
  const isLoading = assetsLoading || categoriesLoading;

  // Error state
  const hasError = assetsError || categoriesError || analyticsError;
  const errorMessage = assetsError || categoriesError || analyticsError;

  return (
    <DashboardLayout onRefresh={handleRefresh} isRefreshing={isRefreshing}>
      {/* Page Header */}
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="px-2 py-0.5 bg-[#1D1D1F] text-white text-[10px] font-bold uppercase rounded-md tracking-widest">
              Enterprise
            </span>
            <span className="text-[13px] font-medium text-[#86868B] flex items-center gap-1">
              <History size={12} /> 
              {isRefreshing ? 'Syncing...' : 'Sync complete'}
            </span>
          </div>
          <h1 className="text-[44px] font-semibold tracking-tight text-[#1D1D1F] leading-none">
            Inventory
          </h1>
          <p className="text-[#86868B] text-[19px] mt-2 font-medium">
            Control center for global distribution.
          </p>
        </div>
        
        <div className="flex gap-4 w-full lg:w-auto">
          <Button
            onClick={handleNewAsset}
            variant="primary"
            size="lg"
            className="flex items-center gap-2 shadow-lg shadow-[#0071E3]/20"
            disabled={isLoading}
          >
            <Plus size={18} />
            New Asset
          </Button>
        </div>
      </header>

      {/* Error Display */}
      {hasError && (
        <div className="mb-8 p-6 bg-[#FFF5F5] border border-[#FF3B30]/20 rounded-2xl">
          <h3 className="font-semibold text-[#FF3B30] mb-2">Error Loading Data</h3>
          <p className="text-[#FF3B30]/80 text-sm">{errorMessage}</p>
          <Button
            onClick={handleRefresh}
            variant="secondary"
            size="sm"
            className="mt-3"
          >
            Retry
          </Button>
        </div>
      )}

      {/* Analytics Dashboard */}
      <StatsGrid
        overview={overview}
        loading={analyticsLoading}
        error={analyticsError}
        className="mb-12"
      />

      {/* Asset Management Table */}
      <AssetTable
        assets={assets}
        categories={categories}
        loading={isLoading}
        onStockUpdate={handleStockUpdate}
        onAssetSelect={handleAssetSelect}
        className="animate-in fade-in zoom-in-95 duration-700 delay-400 fill-mode-both"
      />

      {/* Asset Form Modal */}
      <AssetForm
        isOpen={isAssetFormOpen}
        onClose={handleCloseAssetForm}
        asset={selectedAsset}
        onSuccess={handleAssetFormSuccess}
      />

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes animate-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        
        .animate-in {
          animation: animate-in 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }
        
        .fade-in { 
          opacity: 0; 
          animation: fade-in 0.6s ease-out forwards; 
        }
        
        .slide-in-from-top-4 { 
          transform: translateY(-16px); 
          animation: slide-top 0.6s ease-out forwards; 
        }
        
        .zoom-in-95 { 
          transform: scale(0.95); 
          animation: zoom-in 0.6s ease-out forwards; 
        }
        
        @keyframes fade-in { 
          to { opacity: 1; } 
        }
        
        @keyframes slide-top { 
          to { transform: translateY(0); } 
        }
        
        @keyframes zoom-in { 
          to { transform: scale(1); } 
        }
      `}</style>
    </DashboardLayout>
  );
}