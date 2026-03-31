# Test Database Setup Guide

The property-based tests require a properly configured test database to validate API endpoint behavior. This guide will help you set up the test database.

## Quick Setup Check

Run this command to check your current test database configuration:

```bash
bun run db:test-setup
```

This will check your configuration and provide specific setup instructions if needed.

## Setup Options

### Option 1: Separate Neon Test Database (Recommended)

This is the safest option as it isolates test data from your development database.

1. **Create Test Database in Neon**
   - Go to [Neon Console](https://console.neon.tech/)
   - Navigate to your existing project
   - Create a new database called `inventory_test`
   - Copy the connection string

2. **Configure Environment Variables**
   - Create/update `.env.test.local` file:
   ```bash
   TEST_DATABASE_URL="postgresql://username:password@hostname:5432/inventory_test?sslmode=require"
   ```

3. **Push Schema to Test Database**
   ```bash
   DATABASE_URL="postgresql://username:password@hostname:5432/inventory_test?sslmode=require" bun run db:push
   ```

4. **Verify Setup**
   ```bash
   bun run db:test-setup
   ```

### Option 2: Local PostgreSQL (For Development)

If you prefer to run tests against a local database:

1. **Install PostgreSQL**
   ```bash
   # macOS with Homebrew
   brew install postgresql
   brew services start postgresql
   
   # Windows with Chocolatey
   choco install postgresql
   
   # Ubuntu/Debian
   sudo apt-get install postgresql postgresql-contrib
   ```

2. **Create Test Database**
   ```bash
   createdb inventory_test
   ```

3. **Configure Environment Variables**
   ```bash
   # Add to .env.test.local
   TEST_DATABASE_URL="postgresql://localhost:5432/inventory_test"
   ```

4. **Push Schema**
   ```bash
   DATABASE_URL="postgresql://localhost:5432/inventory_test" bun run db:push
   ```

### Option 3: Use Development Database (Not Recommended)

Only use this if you can't set up a separate test database:

1. **Configure Environment Variables**
   ```bash
   # Add to .env.test.local (use same URL as development)
   TEST_DATABASE_URL="your_development_database_url_here"
   ```

⚠️ **Warning**: Tests will create and delete data in your development database. While tests clean up after themselves, this is not recommended for production data.

## Running Tests

Once your test database is configured:

```bash
# Run all tests
bun run test

# Run only property-based tests
bun run test src/app/api/__tests__/

# Run tests in watch mode
bun run test:watch
```

## Troubleshooting

### "ECONNREFUSED" Error

This means the database connection failed. Check:

1. **Database URL is correct**: Verify the connection string in `.env.test.local`
2. **Database exists**: Make sure you created the test database
3. **Schema is pushed**: Run the `db:push` command with the test database URL
4. **Network access**: For Neon, ensure your IP is whitelisted (usually automatic)

### "Schema not found" Error

This means the database exists but doesn't have the required tables:

```bash
# Push schema to test database
DATABASE_URL="your_test_database_url" bun run db:push
```

### Tests Still Skipping

If tests are still being skipped after setup:

1. **Check environment loading**: Ensure `.env.test.local` is in the project root
2. **Restart test runner**: Stop and restart `bun run test`
3. **Verify configuration**: Run `bun run db:test-setup` again

## What the Tests Validate

The property-based tests validate:

- **Property 6**: Stock updates persist correctly through API endpoints
- **Property 11**: Analytics calculations are accurate across different asset sets

These tests use randomly generated data to ensure the API endpoints work correctly across a wide range of inputs, providing much more comprehensive validation than traditional unit tests.

## Next Steps

Once your test database is configured and tests are passing:

1. The property-based tests will run automatically with `bun run test`
2. Tests will validate API behavior with 10-100 random iterations per property
3. Any failures will provide specific counter-examples to help debug issues
4. You can continue with the next tasks in the implementation plan

## Need Help?

If you encounter issues:

1. Run `bun run db:test-setup` for diagnostic information
2. Check the console output for specific error messages
3. Verify your database connection works outside of tests
4. Ensure all environment variables are properly set