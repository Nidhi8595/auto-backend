import { NextRequest } from 'next/server'

export function validateApiKey(req: NextRequest): { valid: boolean; error?: string } {
  if (process.env.NODE_ENV === 'development') return { valid: true }
  
  const key = req.headers.get('x-api-key')
  if (!key) return { valid: false, error: 'Missing x-api-key header' }
  
  const validKeys = new Set((process.env.API_KEYS ?? '').split(',').map(k => k.trim()))
  if (!validKeys.has(key)) return { valid: false, error: 'Invalid API key' }
  
  return { valid: true }
}