import { extractMetadata } from './extract.js'
import { rateLimit } from './rateLimit.js'
import { clientIp, corsPreflight, json, rateLimitHeaders } from './http.js'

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

export function handleOptions() {
  return corsPreflight()
}

export function handleInfo() {
  return json({
    name: 'InstaUpdate API',
    version: '1.0',
    free: true,
    auth: false,
    endpoints: {
      extract: '/api/v1/extract?url={url}',
      health: '/api/v1/health',
    },
  })
}

export function handleHealth() {
  return json({ ok: true, free: true })
}

export async function handleExtract(request, fallbackIp) {
  const info = rateLimit(clientIp(request, fallbackIp))
  const headers = rateLimitHeaders(info)

  if (info.limited) {
    return json(
      {
        success: false,
        error: 'Rate limit exceeded. This free API allows 60 requests per hour per IP.',
      },
      { status: 429, headers },
    )
  }

  const url = new URL(request.url).searchParams.get('url') || ''
  const cacheKey = url.trim()
  const cached = cacheGet(cacheKey)
  if (cached) {
    return json(
      { success: true, data: cached.data, meta: { ...cached.meta, cached: true } },
      { headers },
    )
  }

  try {
    const { data, source } = await extractMetadata(url)
    const payload = { data, meta: { cached: false, source } }
    cacheSet(cacheKey, payload)
    return json({ success: true, ...payload }, { headers })
  } catch (error) {
    return json(
      {
        success: false,
        error: error.message || 'Failed to extract metadata.',
      },
      { status: error.status || 500, headers },
    )
  }
}
