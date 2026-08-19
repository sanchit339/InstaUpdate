const WINDOW_MS = 60 * 60 * 1000
const MAX_REQUESTS = Number(process.env.RATE_LIMIT_PER_HOUR || 60)
const buckets = new Map()

function prune(now) {
  if (buckets.size < 2000) return
  for (const [key, bucket] of buckets) {
    if (now >= bucket.reset) buckets.delete(key)
  }
}

export function rateLimit(ip) {
  const now = Date.now()
  prune(now)

  const key = ip || 'anonymous'
  let bucket = buckets.get(key)
  if (!bucket || now >= bucket.reset) {
    bucket = { count: 0, reset: now + WINDOW_MS }
    buckets.set(key, bucket)
  }

  bucket.count += 1
  const remaining = Math.max(0, MAX_REQUESTS - bucket.count)
  const limited = bucket.count > MAX_REQUESTS

  return {
    limited,
    limit: MAX_REQUESTS,
    remaining,
    reset: bucket.reset,
  }
}

export function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim()
  }
  return req.socket?.remoteAddress || 'anonymous'
}
