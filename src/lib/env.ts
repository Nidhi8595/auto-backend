import { z } from 'zod'

// Zod schema for all required environment variables
const envSchema = z.object({
    // Database — Supabase PostgreSQL connection string
    DATABASE_URL: z.string().url(),

    // Cohere AI — free tier at cohere.com (no credit card)
    COHERE_API_KEY: z.string().min(1),

    // App config
    NODE_ENV: z.enum(['development', 'production', 'test'])
        .default('development'),
    NEXTAUTH_SECRET: z.string().min(32).optional(),
})

// Parse runs at import time → crash immediately if .env.local is wrong
export const env = envSchema.parse(process.env)

// Type-safe env access everywhere: import { env } from '@/lib/env'
export type Env = z.infer<typeof envSchema>