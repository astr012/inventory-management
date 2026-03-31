# Database Setup Guide

## Prerequisites

1. **Neon Account**: Sign up at [https://console.neon.tech/](https://console.neon.tech/)
2. **Environment Variables**: Configure your database connection

## Step-by-Step Setup

### 1. Create Neon Database

1. Go to [Neon Console](https://console.neon.tech/)
2. Click "Create Project"
3. Choose a project name (e.g., "aetherstock-inventory")
4. Select your preferred region
5. Click "Create Project"

### 2. Get Connection String

1. In your Neon dashboard, go to "Connection Details"
2. Copy the connection string (it looks like):
   ```
   postgresql://username:password@hostname:5432/database_name?sslmode=require
   ```

### 3. Update Environment Variables

1. Open `.env.local` in your project root
2. Replace the placeholder `DATABASE_URL` with your actual Neon connection string:
   ```env
   DATABASE_URL="postgresql://your-username:your-password@your-hostname:5432/your-database?sslmode=require"
   ```

### 4. Test Connection

Run the database connection test:
```bash
bun run db:test
```

You should see: ✅ Database connection is healthy

### 5. Push Schema to Database

Create the tables in your database:
```bash
bun run db:push
```

### 6. (Optional) Open Prisma Studio

View and manage your data:
```bash
bun run db:studio
```

## Troubleshooting

### Connection Issues
- Verify your DATABASE_URL is correct
- Check that your Neon database is active (not sleeping)
- Ensure your IP is allowed (Neon allows all IPs by default)

### Schema Issues
- Run `bun run db:generate` to regenerate Prisma client
- Check that your schema matches the database structure

## Available Scripts

- `bun run db:test` - Test database connection
- `bun run db:push` - Push schema changes to database
- `bun run db:migrate` - Create and apply migrations
- `bun run db:studio` - Open Prisma Studio
- `bun run db:generate` - Generate Prisma client

## Next Steps

Once your database is set up:
1. The inventory management system will automatically create the required tables
2. You can start adding categories and assets through the UI
3. All data will be persisted to your Neon PostgreSQL database