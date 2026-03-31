# AetherStock Source Code Structure

This directory contains the complete source code for the AetherStock Inventory Management System, organized following modern React/Next.js best practices.

## Directory Structure

```
src/
├── app/                    # Next.js App Router pages and layouts
├── components/             # Reusable React components
│   ├── ui/                # Base UI components (atoms)
│   ├── features/          # Feature-specific components (molecules/organisms)
│   │   ├── inventory/     # Inventory management components
│   │   ├── analytics/     # Analytics dashboard components
│   │   └── navigation/    # Navigation and header components
│   └── layout/            # Layout-specific components
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities and configurations
│   ├── constants/         # Application constants and enums
│   ├── database/          # Database connection and configuration
│   ├── utils/             # Helper functions and utilities
│   └── validations/       # Zod validation schemas
├── types/                 # TypeScript type definitions
└── utils/                 # Legacy utilities (to be migrated)
```

## Key Features

### Type Safety
- Complete TypeScript coverage with strict type checking
- Centralized type definitions in `types/` directory
- Zod schemas for runtime validation

### Component Architecture
- Atomic design principles (atoms → molecules → organisms)
- Feature-based component organization
- Reusable UI component library

### State Management
- Custom React hooks for business logic
- Local state with useState/useReducer
- Server state management through API hooks

### Validation
- Client-side validation with Zod schemas
- Server-side validation for API endpoints
- Form validation with error handling

### Utilities
- Comprehensive utility functions for common operations
- Search and filtering utilities
- Analytics calculation functions
- Stock management utilities

## Usage

Import components and utilities using the centralized exports:

```typescript
// Types
import { Asset, Category, StockStatus } from '@/types'

// Components (when created)
import { Button, Input } from '@/components/ui'
import { AssetTable } from '@/components/features/inventory'

// Hooks
import { useAssets, useCategories } from '@/hooks'

// Utilities
import { formatCurrency, generateSKU } from '@/lib/utils'

// Validation
import { CreateAssetSchema } from '@/lib/validations'

// Constants
import { STOCK_STATUS, API_ENDPOINTS } from '@/lib/constants'
```

## Next Steps

1. Implement UI components in `components/ui/`
2. Create feature components in `components/features/`
3. Build API routes using the validation schemas
4. Implement database operations with Prisma
5. Add comprehensive testing with property-based tests