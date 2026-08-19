export function apiOrigin() {
  if (typeof window === 'undefined') return ''
  return window.location.origin
}

export function extractEndpoint(url) {
  const endpoint = new URL('/api/v1/extract', apiOrigin() || 'http://localhost:5173')
  if (url) endpoint.searchParams.set('url', url)
  return endpoint.toString()
}

export async function extractUrl(url) {
  const response = await fetch(`/api/v1/extract?url=${encodeURIComponent(url)}`)
  const json = await response.json().catch(() => null)

  const limit = response.headers.get('X-RateLimit-Limit')
  const remaining = response.headers.get('X-RateLimit-Remaining')

  if (!response.ok || !json?.success) {
    throw Object.assign(new Error(json?.error || `Request failed (${response.status})`), {
      status: response.status,
      rateLimit: { limit, remaining },
    })
  }

  return {
    data: json.data,
    meta: json.meta,
    rateLimit: { limit, remaining },
  }
}
