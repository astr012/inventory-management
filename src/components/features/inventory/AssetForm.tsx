import React, { useState, useEffect } from 'react';
import { Modal, Input, Select, Button } from '@/components/ui';
import { useCategories } from '@/hooks/useCategories';
import { useAssets } from '@/hooks/useAssets';
import { AssetFormSchema } from '@/lib/validations/asset';
import { generateSKU } from '@/lib/utils/sku';
import { Asset, CreateAssetInput, UpdateAssetInput } from '@/types/database';
import { z } from 'zod';

export interface AssetFormProps {
  isOpen: boolean;
  onClose: () => void;
  asset?: Asset; // If provided, form is in edit mode
  onSuccess?: (asset: Asset) => void;
}

type FormData = z.infer<typeof AssetFormSchema>;

interface FormErrors {
  name?: string;
  categoryId?: string;
  stock?: string;
  minStock?: string;
  price?: string;
  general?: string;
}

const AssetForm: React.FC<AssetFormProps> = ({
  isOpen,
  onClose,
  asset,
  onSuccess
}) => {
  const isEditMode = !!asset;
  const { categories, loading: categoriesLoading } = useCategories();
  const { createAsset, updateAsset } = useAssets({ initialFetch: false });

  // Form state
  const [formData, setFormData] = useState<FormData>({
    name: '',
    categoryId: '',
    stock: 0,
    minStock: 0,
    price: 0
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedSKU, setGeneratedSKU] = useState<string>('');

  // Initialize form data when asset prop changes
  useEffect(() => {
    if (isEditMode && asset) {
      setFormData({
        name: asset.name,
        categoryId: asset.categoryId,
        stock: asset.stock,
        minStock: asset.minStock,
        price: Number(asset.price)
      });
      setGeneratedSKU(asset.sku);
    } else {
      // Reset form for create mode
      setFormData({
        name: '',
        categoryId: '',
        stock: 0,
        minStock: 0,
        price: 0
      });
      setGeneratedSKU('');
    }
    setErrors({});
  }, [isEditMode, asset, isOpen]);

  // Generate SKU when name or category changes (only in create mode)
  useEffect(() => {
    if (!isEditMode && formData.name && formData.categoryId) {
      const selectedCategory = categories.find(cat => cat.id === formData.categoryId);
      if (selectedCategory) {
        const sku = generateSKU(formData.name, selectedCategory.name);
        setGeneratedSKU(sku);
      }
    }
  }, [formData.name, formData.categoryId, categories, isEditMode]);

  const handleInputChange = (field: keyof FormData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear field-specific error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  const validateForm = (): boolean => {
    try {
      AssetFormSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: FormErrors = {};
        error.issues.forEach(err => {
          const field = err.path[0] as keyof FormErrors;
          newErrors[field] = err.message;
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      let result: Asset;

      if (isEditMode && asset) {
        // Update existing asset
        const updateData: UpdateAssetInput = {
          name: formData.name,
          categoryId: formData.categoryId,
          stock: formData.stock,
          minStock: formData.minStock,
          price: formData.price
        };
        result = await updateAsset(asset.id, updateData);
      } else {
        // Create new asset
        const createData: CreateAssetInput = {
          name: formData.name,
          categoryId: formData.categoryId,
          stock: formData.stock,
          minStock: formData.minStock,
          price: formData.price
        };
        result = await createAsset(createData);
      }

      onSuccess?.(result);
      onClose();
    } catch (error) {
      console.error('Error submitting form:', error);
      setErrors({
        general: error instanceof Error ? error.message : 'An unexpected error occurred'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  // Prepare category options for Select component
  const categoryOptions = categories.map(category => ({
    value: category.id,
    label: category.name
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditMode ? 'Edit Asset' : 'Add New Asset'}
      description={isEditMode ? 'Update asset information' : 'Create a new inventory asset'}
      position="right"
      className="max-w-[520px]"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* General Error */}
        {errors.general && (
          <div className="p-4 bg-[#FFF5F5] border border-[#FF3B30]/20 rounded-2xl">
            <p className="text-[#FF3B30] text-[14px] font-medium">
              {errors.general}
            </p>
          </div>
        )}

        {/* Asset Name */}
        <Input
          label="Asset Name"
          placeholder="Enter asset name"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          error={errors.name}
          disabled={isSubmitting}
        />

        {/* Category Selection */}
        <Select
          label="Category"
          placeholder={categoriesLoading ? "Loading categories..." : "Select a category"}
          options={categoryOptions}
          value={formData.categoryId}
          onChange={(value) => handleInputChange('categoryId', value)}
          error={errors.categoryId}
          disabled={isSubmitting || categoriesLoading}
        />

        {/* SKU Preview */}
        {generatedSKU && (
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-[#86868B] uppercase tracking-[0.2em] ml-1">
              {isEditMode ? 'SKU' : 'Generated SKU'}
            </label>
            <div className="bg-[#F5F5F7] border border-transparent rounded-2xl py-4 px-6 text-[16px] font-medium text-[#86868B]">
              {generatedSKU}
            </div>
            {!isEditMode && (
              <p className="text-[#86868B] text-[12px] font-medium ml-1">
                SKU will be automatically generated based on asset name and category
              </p>
            )}
          </div>
        )}

        {/* Stock Level */}
        <Input
          label="Current Stock"
          type="number"
          placeholder="0"
          value={formData.stock.toString()}
          onChange={(e) => handleInputChange('stock', parseInt(e.target.value) || 0)}
          error={errors.stock}
          disabled={isSubmitting}
          min="0"
        />

        {/* Minimum Stock */}
        <Input
          label="Minimum Stock Level"
          type="number"
          placeholder="0"
          value={formData.minStock.toString()}
          onChange={(e) => handleInputChange('minStock', parseInt(e.target.value) || 0)}
          error={errors.minStock}
          disabled={isSubmitting}
          min="0"
          helperText="Alert threshold for low stock warnings"
        />

        {/* Price */}
        <Input
          label="Unit Price"
          type="number"
          placeholder="0.00"
          value={formData.price.toString()}
          onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
          error={errors.price}
          disabled={isSubmitting}
          min="0"
          step="0.01"
          leftIcon={
            <span className="text-[14px] font-medium">$</span>
          }
        />

        {/* Form Actions */}
        <div className="flex gap-3 pt-6">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting || categoriesLoading}
            className="flex-1"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {isEditMode ? 'Updating...' : 'Creating...'}
              </div>
            ) : (
              isEditMode ? 'Update Asset' : 'Create Asset'
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export { AssetForm };