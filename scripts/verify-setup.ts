#!/usr/bin/env bun

import { config } from 'dotenv'

// Load environment variables
config({ path: '.env.local' })

async function verifySetup() {
  console.log('🔍 Verifying AetherStock setup...\n')

  // Check environment variables
  console.log('📋 Environment Variables:')
  console.log('  DATABASE_URL:', process.env.DATABASE_URL ? '✅ Set' : '❌ Not set')
  console.log('  NEXTAUTH_SECRET:', process.env.NEXTAUTH_SECRET ? '✅ Set' : '❌ Not set')
  console.log('  NEXTAUTH_URL:', process.env.NEXTAUTH_URL ? '✅ Set' : '❌ Not set')
  console.log()

  // Check dependencies
  console.log('📦 Dependencies:')
  try {
    await import('@prisma/client')
    console.log('  @prisma/client: ✅ Installed')
  } catch {
    console.log('  @prisma/client: ❌ Missing')
  }

  try {
    await import('@prisma/adapter-pg')
    console.log('  @prisma/adapter-pg: ✅ Installed')
  } catch {
    console.log('  @prisma/adapter-pg: ❌ Missing')
  }

  try {
    await import('zod')
    console.log('  zod: ✅ Installed')
  } catch {
    console.log('  zod: ❌ Missing')
  }

  try {
    await import('fast-check')
    console.log('  fast-check: ✅ Installed')
  } catch {
    console.log('  fast-check: ❌ Missing')
  }

  try {
    await import('pg')
    console.log('  pg: ✅ Installed')
  } catch {
    console.log('  pg: ❌ Missing')
  }
  console.log()

  // Check file structure
  console.log('📁 Project Structure:')
  const requiredFiles = [
    'prisma/schema.prisma',
    'prisma.config.ts',
    'src/lib/database/index.ts',
    'src/lib/database/connection.ts',
    'src/lib/validations/index.ts',
    'src/lib/utils/index.ts',
    'src/lib/constants/index.ts',
  ]

  for (const file of requiredFiles) {
    try {
      const fs = await import('fs/promises');
      await fs.readFile(file, 'utf-8');
      console.log(`  ${file}: ✅ Exists`);
    } catch {
      console.log(`  ${file}: ❌ Missing`);
    }
  }
  console.log()

  // Test imports
  console.log('🔧 Module Imports:')
  try {
    const { prisma } = await import('../src/lib/database/index')
    console.log('  Database client: ✅ Imported')
  } catch (error) {
    console.log('  Database client: ❌ Failed to import')
    console.log('    Error:', error instanceof Error ? error.message : 'Unknown error')
  }

  try {
    const validations = await import('../src/lib/validations/index')
    console.log('  Validation schemas: ✅ Imported')
  } catch (error) {
    console.log('  Validation schemas: ❌ Failed to import')
    console.log('    Error:', error instanceof Error ? error.message : 'Unknown error')
  }

  try {
    const utils = await import('../src/lib/utils/index')
    console.log('  Utility functions: ✅ Imported')
  } catch (error) {
    console.log('  Utility functions: ❌ Failed to import')
    console.log('    Error:', error instanceof Error ? error.message : 'Unknown error')
  }

  try {
    const constants = await import('../src/lib/constants/index')
    console.log('  Constants: ✅ Imported')
  } catch (error) {
    console.log('  Constants: ❌ Failed to import')
    console.log('    Error:', error instanceof Error ? error.message : 'Unknown error')
  }
  console.log()

  // Database connection test
  console.log('🗄️  Database Connection:')
  try {
    const { testDatabaseConnection } = await import('../src/lib/database/connection')
    const result = await testDatabaseConnection()
    
    if (result.success) {
      console.log('  Connection: ✅', result.message)
    } else {
      console.log('  Connection: ⚠️ ', result.message)
      console.log('  Note: This is expected if you haven\'t set up your Neon database yet')
    }
  } catch (error) {
    console.log('  Connection: ❌ Test failed')
    console.log('    Error:', error instanceof Error ? error.message : 'Unknown error')
  }
  console.log()

  console.log('🎉 Setup verification complete!')
  console.log()
  console.log('📝 Next steps:')
  console.log('1. Set up your Neon database (see scripts/setup-database.md)')
  console.log('2. Update DATABASE_URL in .env.local')
  console.log('3. Run: bun run db:push')
  console.log('4. Start development: bun run dev')
}

verifySetup().catch(console.error)