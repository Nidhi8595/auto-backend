import { PrismaClient } from '@prisma/client'

// globalThis persists across Next.js hot reloads in development.
// Without this, each file save creates a NEW PrismaClient instance,
// exhausting the Supabase connection pool (max 20 connections on free tier).
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development'
      ? ['query', 'error']  // logs SQL in dev
      : ['error'],           // only errors in prod
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}