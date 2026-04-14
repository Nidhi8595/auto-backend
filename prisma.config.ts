// prisma.config.ts
import { defineConfig } from 'prisma/config'
import * as dotenv from 'dotenv'

// Prisma v6 skips .env loading when this file exists.
// We manually load it here — path.resolve finds .env in project root.
dotenv.config({ path: '.env' })

export default defineConfig({
  earlyAccess: true,
  datasources: {
    db: {
      url: process.env.DATABASE_URL!,
    },
  },
})