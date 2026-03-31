#!/usr/bin/env bun

import { config } from 'dotenv'
import { testDatabaseConnection } from '../src/lib/database/connection'

// Load environment variables
config({ path: '.env.local' })

async function main() {
  console.log('🔍 Testing database connection...')
  console.log('📍 Database URL:', process.env.DATABASE_URL ? 'Set' : 'Not set')
  
  const result = await testDatabaseConnection()
  
  if (result.success) {
    console.log('✅', result.message)
    process.exit(0)
  } else {
    console.log('❌', result.message)
    console.log('\n📝 Next steps:')
    console.log('1. Set up a Neon PostgreSQL database at https://console.neon.tech/')
    console.log('2. Update DATABASE_URL in .env.local with your connection string')
    console.log('3. Run: bunx prisma db push')
    process.exit(1)
  }
}

main().catch(console.error)