# Technology Stack

## Core Technologies

### Frontend Framework
- **Next.js 16.1.1** with App Router - React-based full-stack framework
- **React 19.2.3** - UI library with React Compiler enabled
- **TypeScript 5** - Type-safe JavaScript development

### Styling & UI
- **Tailwind CSS 4** - Utility-first CSS framework
- **PostCSS** - CSS processing and optimization
- **Geist Fonts** - Modern typography (Sans & Mono variants)

### Database & ORM
- **Neon PostgreSQL** - Serverless PostgreSQL database
- **Prisma 7.2.0** - Type-safe database ORM and client

### Validation & Testing
- **Zod 4.3.5** - Runtime type validation and schema parsing
- **fast-check 4.5.3** - Property-based testing framework

### Development Tools
- **ESLint 9** - Code linting and formatting
- **Bun** - Package manager and JavaScript runtime

## Package Manager

**Always use `bun` as the package manager for this project.**

### Common Commands

```bash
# Install dependencies
bun install

# Development server
bun run dev

# Production build
bun run build

# Start production server
bun run start

# Linting
bun run lint

# Add new dependencies
bun add <package-name>

# Add dev dependencies
bun add -d <package-name>

# Remove dependencies
bun remove <package-name>
```

## Architecture Patterns

### Component Architecture
- **Atomic Design**: UI components organized by complexity (atoms, molecules, organisms)
- **Feature-based Structure**: Components grouped by business functionality
- **Separation of Concerns**: Clear distinction between UI, business logic, and data layers

### State Management
- **React Built-in State**: useState, useReducer for local component state
- **Custom Hooks**: Encapsulate business logic and API interactions
- **Server State**: Leverage Next.js server components for data fetching

### API Design
- **RESTful Endpoints**: Standard HTTP methods for CRUD operations
- **Type-safe APIs**: Full TypeScript coverage from database to frontend
- **Error Handling**: Centralized error management with user-friendly messages

## Performance Considerations

- **React Compiler**: Enabled for automatic optimization
- **Server Components**: Minimize client-side JavaScript bundle
- **Database Optimization**: Efficient queries with Prisma
- **Bundle Analysis**: Monitor and optimize client-side performance