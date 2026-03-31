# Project Structure

## Directory Organization

```
src/
├── app/                          # Next.js App Router
│   ├── (dashboard)/             # Route groups for dashboard pages
│   │   ├── inventory/           # Inventory management pages
│   │   ├── analytics/           # Analytics and reporting pages
│   │   └── layout.tsx           # Dashboard-specific layout
│   ├── api/                     # API route handlers
│   │   ├── assets/              # Asset CRUD operations
│   │   ├── categories/          # Category management endpoints
│   │   └── analytics/           # Analytics data endpoints
│   ├── globals.css              # Global styles and Tailwind imports
│   ├── layout.tsx               # Root application layout
│   ├── page.tsx                 # Main inventory dashboard page
│   └── favicon.ico              # Application favicon
├── components/                   # Reusable React components
│   ├── ui/                      # Base UI components (atoms)
│   │   ├── Button/              # Button component variants
│   │   ├── Input/               # Form input components
│   │   ├── Modal/               # Modal and dialog components
│   │   ├── Badge/               # Status badge components
│   │   └── Table/               # Data table components
│   ├── features/                # Feature-specific components (molecules/organisms)
│   │   ├── inventory/           # Inventory management components
│   │   ├── analytics/           # Analytics dashboard components
│   │   └── navigation/          # Navigation and header components
│   └── layout/                  # Layout-specific components
├── lib/                         # Utilities and configurations
│   ├── database/                # Database connection and configuration
│   ├── validations/             # Zod validation schemas
│   ├── utils/                   # Helper functions and utilities
│   └── constants/               # Application constants and enums
├── types/                       # TypeScript type definitions
│   ├── database.ts              # Database model types
│   ├── api.ts                   # API request/response types
│   └── components.ts            # Component prop types
├── hooks/                       # Custom React hooks
│   ├── useAssets.ts             # Asset management hook
│   ├── useSearch.ts             # Search and filtering hook
│   └── useAnalytics.ts          # Analytics data hook
└── styles/                      # Additional styling files
```

## Naming Conventions

### Files and Directories
- **Components**: PascalCase for component files (`AssetTable.tsx`)
- **Hooks**: camelCase starting with "use" (`useAssets.ts`)
- **Utilities**: camelCase for utility functions (`formatCurrency.ts`)
- **Types**: camelCase with descriptive names (`assetTypes.ts`)
- **API Routes**: kebab-case for route segments (`/api/low-stock`)

### Code Conventions
- **Interfaces**: PascalCase with descriptive names (`Asset`, `StockStatus`)
- **Enums**: PascalCase for enum names, UPPER_CASE for values
- **Constants**: UPPER_SNAKE_CASE for module-level constants
- **Functions**: camelCase with verb-noun pattern (`createAsset`, `updateStock`)

## Component Organization

### UI Components (Design System)
Located in `src/components/ui/` - These are the foundational building blocks:
- **Atomic**: Button, Input, Badge, Icon
- **Reusable**: Independent of business logic
- **Styled**: Follow Apple design principles with Tailwind CSS

### Feature Components
Located in `src/components/features/` - Business logic components:
- **Domain-specific**: Tied to inventory management functionality
- **Composed**: Built using UI components
- **Stateful**: May contain business logic and state management

### Layout Components
Located in `src/components/layout/` - Structural components:
- **Shell**: Overall application structure
- **Navigation**: Headers, sidebars, breadcrumbs
- **Responsive**: Handle different screen sizes and layouts

## API Structure

### Route Organization
- **RESTful**: Follow REST conventions for resource endpoints
- **Nested**: Group related endpoints under feature directories
- **Versioned**: Prepare for API versioning if needed

### Error Handling
- **Consistent**: Standardized error response format
- **Typed**: TypeScript interfaces for all API responses
- **User-friendly**: Clear error messages for client consumption

## Database Integration

### Prisma Schema Location
- **Schema**: `prisma/schema.prisma` (standard Prisma location)
- **Migrations**: `prisma/migrations/` for database version control
- **Seed**: `prisma/seed.ts` for initial data population

### Type Generation
- **Auto-generated**: Prisma generates TypeScript types
- **Import**: Use generated types throughout the application
- **Sync**: Keep database schema and TypeScript types in sync

## Development Workflow

### File Creation Guidelines
1. **Start with types**: Define interfaces before implementation
2. **Build bottom-up**: Create UI components before feature components
3. **Test early**: Write tests alongside component development
4. **Document**: Include JSDoc comments for complex functions

### Import Organization
```typescript
// External libraries
import React from 'react';
import { NextRequest } from 'next/server';

// Internal utilities
import { cn } from '@/lib/utils';
import { AssetSchema } from '@/lib/validations';

// Internal components
import { Button } from '@/components/ui/Button';
import { AssetForm } from '@/components/features/inventory';

// Types
import type { Asset } from '@/types/database';
```

### Code Organization Principles
- **Single Responsibility**: Each file should have one clear purpose
- **Dependency Direction**: Higher-level components depend on lower-level ones
- **Separation of Concerns**: Keep UI, business logic, and data access separate
- **Consistency**: Follow established patterns throughout the codebase