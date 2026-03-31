import { PrismaClient } from '@prisma/client';
import { prisma } from './index';

/**
 * Get the appropriate Prisma client based on environment
 */
export const getDbClient = (): PrismaClient => {
  // Only use test client when VITEST is explicitly set to 'true'
  if (process.env.VITEST === 'true') {
    try {
      // Use eval to prevent Next.js from analyzing this require statement
      const testConnection = (0, eval)('require')('./test-connection');
      return testConnection.testPrisma;
    } catch (error) {
      console.warn('Test database not available, falling back to regular client');
      return prisma;
    }
  }
  
  // Use regular client for all other cases (development, production)
  return prisma;
};