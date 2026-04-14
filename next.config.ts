import type { NextConfig } from 'next'

const config: NextConfig = {
  turbopack: {
    // Silences the lockfile workspace warning
    root: __dirname,
  },
  // Allow large AI responses
  experimental: {
    serverActions: { bodySizeLimit: '2mb' },
  },
}

export default config