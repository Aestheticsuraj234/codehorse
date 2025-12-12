# Migration Notes

## Database Schema Change

The Prisma schema has been updated to fix a typo:
- `usuage` field renamed to `usage` in the User model

**Action Required:**
You need to create and run a Prisma migration to update the database schema:

```bash
npx prisma migrate dev --name fix_user_usage_typo
```

This will:
1. Create a migration file
2. Update the database schema
3. Regenerate the Prisma client

**Note:** If you have existing data, the migration will automatically rename the column.

## Environment Variables

A new environment variable validation system has been added in `lib/env.ts`. 

**Optional:** You can import and call `validateEnv()` at application startup to fail fast if required environment variables are missing.

Example usage in `app/layout.tsx` or a startup script:
```typescript
import { validateEnv } from "@/lib/env";

// Validate environment variables at startup
if (process.env.NODE_ENV === "production") {
  validateEnv();
}
```

## Directory Rename

The `module/dashbard` directory has been renamed to `module/dashboard`. All imports have been updated automatically.

## Code Quality Improvements

All functions now have comprehensive JSDoc comments for better IDE support and documentation.
