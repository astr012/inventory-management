# Test Database Setup Guide

This guide explains how to set up a test database for running property-based tests.

## Option 1: Separate Test Database (Recommended)

### 1. Create a separate test database in Neon

1. Go to your [Neon Console](https://console.neon.tech/)
2. Create a new database in your project called `inventory_test`
3. Copy the connection string for the test database

### 2. Set up environment variables

Create a `.env.test.local` file (this file is gitignored):

```bash
# Test Database Configuration
TEST_DATABASE_URL="postgresql://username:password@hostname:5432/inventory_test?sslmode=require"
```

### 3. Push schema to test database

```bash
# Set the test database URL temporarily
export DATABASE_URL="your_test_database_url_here"

# Push the schema to test database
bun run db:push

# Reset to development database URL
export DATABASE_URL="your_development_database_url_here"
```

## Option 2: Use Development Database with Isolation

If you prefer to use the same database, the tests are designed to:
- Use unique test data that won't conflict with development data
- Clean up all test data after each test
- Use transactions that can be rolled back

### Set up environment variables

Create a `.env.test.local` file:

```bash
# Use development database for testing (with proper cleanup)
TEST_DATABASE_URL="postgresql://username:password@hostname:5432/inventory_dev?sslmode=require"
```

## Option 3: Local PostgreSQL for Testing

### 1. Install PostgreSQL locally

```bash
# On macOS with Homebrew
brew install postgresql
brew services start postgresql

# On Windows with Chocolatey
choco install postgresql

# On Ubuntu/Debian
sudo apt-get install postgresql postgresql-contrib
```

### 2. Create local test database

```bash
# Create database
createdb inventory_test

# Set up environment variables
echo 'TEST_DATABASE_URL="postgresql://localhost:5432/inventory_test"' > .env.test.local
```

### 3. Push schema to local database

```bash
# Set the test database URL temporarily
export DATABASE_URL="postgresql://localhost:5432/inventory_test"

# Push the schema
bun run db:push
```

## Running Tests

Once your test database is configured:

```bash
# Run all tests once
bun run test

# Run tests in watch mode
bun run test:watch

# Run only property-based tests
bun run test src/lib/database/services/__tests__/

# Run with coverage
bun run test:coverage
```

## Troubleshooting

### Connection Refused Error

If you see `ECONNREFUSED`, check:

1. **Database URL is correct**: Verify the connection string in your `.env.test.local`
2. **Database exists**: Make sure the test database has been created
3. **Schema is pushed**: Run `bun run db:push` with the test database URL
4. **Network access**: Ensure your IP is whitelisted in Neon (if using Neon)

### Schema Errors

If you see schema-related errors:

```bash
# Generate Prisma client
bun run db:generate

# Push schema to test database
DATABASE_URL="your_test_db_url" bun run db:push
```

### Test Data Conflicts

If tests fail due to data conflicts:

1. Check that test cleanup is working properly
2. Manually clean the test database if needed:

```sql
-- Connect to your test database and run:
DELETE FROM assets;
DELETE FROM categories;
```

## Environment Variables Priority

The test setup looks for database URLs in this order:

1. `TEST_DATABASE_URL` (from `.env.test.local`)
2. `DATABASE_URL` (fallback to development database)

Make sure to set `TEST_DATABASE_URL` for proper test isolation.