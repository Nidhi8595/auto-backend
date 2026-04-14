const store = new Map<string, { count: number; resetTime: number }>()

export function rateLimit(ip: string, max = 60, windowMs = 60_000) {
  const now = Date.now()
  const entry = store.get(ip)
  
  if (!entry || now > entry.resetTime) {
    store.set(ip, { count: 1, resetTime: now + windowMs })
    return { allowed: true, remaining: max - 1 }
  }
  
  entry.count++
  return { allowed: entry.count <= max, remaining: Math.max(0, max - entry.count) }
}