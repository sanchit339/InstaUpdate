import { Router } from 'express'
import { extractMetadata } from './extract.js'
import { clientIp, rateLimit } from './rateLimit.js'

const CACHE_TTL_MS = 5 * 60 * 1000
const CACHE_MAX = 400
const cache = new Map()

function cacheGet(key) {
  const hit = cache.get(key)
  if (!hit) return null
  if (Date.now() > hit.expires) {
    cache.delete(key)
    return null
  }
  return hit.value
}

function cacheSet(key, value) {
  if (cache.size >= CACHE_MAX) {
    const first = cache.keys().next().value
    cache.delete(first)
  }
  cache.set(key, { value, expires: Date.now() + CACHE_TTL_MS })
}

function applyCors(req, res, next) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader(
    'Access-Control-Expose-Headers',
    'X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset',
  )
  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }
  next()
}

function applyRateLimitHeaders(res, info) {
  res.setHeader('X-RateLimit-Limit', String(info.limit))
  res.setHeader('X-RateLimit-Remaining', String(info.remaining))
  res.setHeader('X-RateLimit-Reset', String(Math.ceil(info.reset / 1000)))
}

export function createApiRouter() {
  const router = Router()
  router.use(applyCors)

  router.get('/v1', (req, res) => {
    res.json({
      name: 'InstaUpdate API',
      version: '1.0',
      free: true,
      auth: false,
      endpoints: {
        extract: '/api/v1/extract?url={url}',
        health: '/api/v1/health',
      },
    })
  })

  router.get('/v1/health', (req, res) => {
    res.json({ ok: true, free: true })
  })

  router.get('/v1/extract', async (req, res) => {
    const info = rateLimit(clientIp(req))
    applyRateLimitHeaders(res, info)

    if (info.limited) {
      res.status(429).json({
        success: false,
        error: 'Rate limit exceeded. This free API allows 60 requests per hour per IP.',
      })
      return
    }

    const url = typeof req.query.url === 'string' ? req.query.url : ''
    const cacheKey = url.trim()
    const cached = cacheGet(cacheKey)
    if (cached) {
      res.json({ success: true, data: cached.data, meta: { ...cached.meta, cached: true } })
      return
    }

    try {
      const { data, source } = await extractMetadata(url)
      const payload = { data, meta: { cached: false, source } }
      cacheSet(cacheKey, payload)
      res.json({ success: true, ...payload })
    } catch (error) {
      const status = error.status || 500
      res.status(status).json({
        success: false,
        error: error.message || 'Failed to extract metadata.',
      })
    }
  })

  return router
}
