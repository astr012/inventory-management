import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

// Test database configuration
const getTestDatabaseUrl = (): string => {
  // Don't require database during build
  if (process.env.NODE_ENV === 'production' || process.env.CI === 'true') {
    throw new Error('Test database not available during build');
  }

  const testUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;
  
  if (!testUrl) {
    throw new Error(
      'TEST_DATABASE_URL or DATABASE_URL environment variable is required for testing. ' +
      'Please set up a test database connection string.'
    );
  }
  
  // Check if it's a placeholder URL
  if (testUrl.includes('placeholder')) {
    throw new Error(
      'Database connection failed: ECONNREFUSED - No database connection available for testing. ' +
      'The property tests require a test database to be configured and running. ' +
      'Please update your .env.local file with a real database URL or set TEST_DATABASE_URL.'
    );
  }
  
  return testUrl;
};

// Create test connection pool with error handling
const createTestPool = () => {
  try {
    const connectionString = getTestDatabaseUrl();
    
    return new Pool({
      connectionString,
      // Test-specific pool configuration
      max: 5, // Smaller pool for tests
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
  } catch (error) {
    // Re-throw with the original error message for better debugging
    throw error;
  }
};

// Create test Prisma client with error handling
const createTestPrismaClient = () => {
  // Don't create test client during build
  if (process.env.NODE_ENV === 'production' || process.env.CI === 'true') {
    throw new Error('Test database not available during build');
  }

  try {
    const pool = createTestPool();
    const adapter = new PrismaPg(pool);
    
    return new PrismaClient({
      adapter,
      log: process.env.NODE_ENV === 'test' ? [] : ['error'], // Reduce logging in tests
    });
  } catch (error) {
    // Return a mock client that will fail gracefully
    console.error('Failed to create test database client:', error);
    throw error;
  }
};

// Global test client
const globalForTestPrisma = globalThis as unknown as {
  testPrisma: PrismaClient | undefined
}

export const testPrisma = 
  globalForTestPrisma.testPrisma ?? createTestPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForTestPrisma.testPrisma = testPrisma;
}

// Test database utilities
export const setupTestDatabase = async (): Promise<void> => {
  try {
    // Verify connection
    await testPrisma.$connect();
    
    // Test a simple query to ensure the database is accessible
    await testPrisma.$queryRaw`SELECT 1`;
    
    console.log('Test database connected successfully');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    // Provide specific error message for connection issues
    if (errorMessage.includes('ECONNREFUSED') || errorMessage.includes('placeholder')) {
      throw new Error(
        'Database connection failed: ECONNREFUSED - No database connection available for testing. ' +
        'The property tests require a test database to be configured and running.'
      );
    }
    
    console.error('Failed to setup test database:', error);
    throw new Error(
      `Database connection failed: ${errorMessage} - ` +
      'No database connection available for testing. The property tests require a test database to be configured and running.'
    );
  }
};

export const teardownTestDatabase = async (): Promise<void> => {
  try {
    await testPrisma.$disconnect();
  } catch (error) {
    console.warn('Error during test database teardown:', error);
  }
};

// Clean test data utility
export const cleanTestData = async (): Promise<void> => {
  try {
    // Delete in correct order to respect foreign key constraints
    await testPrisma.asset.deleteMany({});
    await testPrisma.category.deleteMany({});
  } catch (error) {
    console.warn('Error cleaning test data:', error);
  }
};