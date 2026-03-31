import { defineConfig } from 'vitest/config';
import { resolve } from 'path';
import { config } from 'dotenv';

// Load test environment variables
config({ path: '.env.test.local' });
config({ path: '.env.test' });

export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
    // Load environment files
    env: {
      NODE_ENV: 'test',
      VITEST: 'true',
      // Pass through database URLs for tests
      DATABASE_URL: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL,
      TEST_DATABASE_URL: process.env.TEST_DATABASE_URL,
    },
    // Test timeout for database operations
    testTimeout: 30000,
    // Hook timeout for setup/teardown
    hookTimeout: 30000,
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
});