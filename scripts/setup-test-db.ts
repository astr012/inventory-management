#!/usr/bin/env bun

/**
 * Test Database Setup Script
 * 
 * This script helps set up a test database for running property-based tests.
 * It checks for database connectivity and provides setup instructions.
 */

import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { config } from 'dotenv';

// Load test environment variables
config({ path: '.env.test.local' });
config({ path: '.env.test' });

const testDatabaseUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;

async function checkTestDatabase() {
  console.log('🔍 Checking test database configuration...\n');

  if (!testDatabaseUrl) {
    console.log('❌ No database URL found');
    console.log('Please set TEST_DATABASE_URL in .env.test.local\n');
    printSetupInstructions();
    process.exit(1);
  }

  console.log(`📍 Database URL: ${testDatabaseUrl.replace(/:[^:@]*@/, ':***@')}`);

  // Create connection pool and adapter
  const pool = new Pool({
    connectionString: testDatabaseUrl,
  });

  const adapter = new PrismaPg(pool);

  const prisma = new PrismaClient({
    adapter,
    log: ['error'],
  });

  try {
    // Test connection
    await prisma.$connect();
    console.log('✅ Database connection successful');

    // Test schema
    try {
      await prisma.category.findFirst();
      console.log('✅ Database schema is ready');
      console.log('\n🎉 Test database is properly configured!');
      console.log('You can now run: bun run test');
    } catch (schemaError) {
      console.log('⚠️  Database connected but schema not found');
      console.log('Run: DATABASE_URL="' + testDatabaseUrl + '" bun run db:push');
    }
  } catch (error) {
    console.log('❌ Database connection failed');
    console.log('Error:', error instanceof Error ? error.message : error);
    console.log('\n');
    printSetupInstructions();
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

function printSetupInstructions() {
  console.log('📋 Test Database Setup Instructions:');
  console.log('');
  console.log('Option 1: Separate Neon Test Database (Recommended)');
  console.log('1. Go to https://console.neon.tech/');
  console.log('2. Create a new database in your project: "inventory_test"');
  console.log('3. Copy the connection string');
  console.log('4. Add to .env.test.local:');
  console.log('   TEST_DATABASE_URL="postgresql://user:pass@host:5432/inventory_test?sslmode=require"');
  console.log('5. Push schema: DATABASE_URL="$TEST_DATABASE_URL" bun run db:push');
  console.log('');
  console.log('Option 2: Local PostgreSQL');
  console.log('1. Install PostgreSQL locally');
  console.log('2. Create database: createdb inventory_test');
  console.log('3. Add to .env.test.local:');
  console.log('   TEST_DATABASE_URL="postgresql://localhost:5432/inventory_test"');
  console.log('4. Push schema: DATABASE_URL="$TEST_DATABASE_URL" bun run db:push');
  console.log('');
  console.log('Option 3: Use Development Database (Not Recommended)');
  console.log('1. Set TEST_DATABASE_URL to same as DATABASE_URL');
  console.log('2. Tests will clean up after themselves');
}

// Run the check
checkTestDatabase().catch(console.error);