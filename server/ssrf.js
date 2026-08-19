import { isIP } from 'node:net'

const BLOCKED_HOSTS = new Set([
  'localhost',
  'localhost.',
  '0.0.0.0',
  '::',
  '::1',
  'metadata.google.internal',
  'metadata.google.internal.',
])

function isPrivateIpv4(ip) {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true
  }
  const [a, b] = parts
  if (a === 10 || a === 127 || a === 0) return true
  if (a === 169 && b === 254) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 168) return true
  if (a === 100 && b >= 64 && b <= 127) return true
  if (a === 198 && (b === 18 || b === 19)) return true
  return false
}

function isPrivateIpv6(ip) {
  const normalized = ip.toLowerCase()
  if (normalized === '::1' || normalized === '::') return true
  if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true
  if (normalized.startsWith('fe80')) return true
  if (normalized.startsWith('::ffff:')) {
    return isPrivateIpv4(normalized.replace('::ffff:', ''))
  }
  return false
}

export function assertPublicHttpUrl(raw) {
  if (typeof raw !== 'string' || !raw.trim()) {
    throw Object.assign(new Error('Missing url query parameter.'), { status: 400 })
  }

  const trimmed = raw.trim()
  if (trimmed.length > 2048) {
    throw Object.assign(new Error('URL is too long.'), { status: 400 })
  }

  let parsed
  try {
    parsed = new URL(trimmed)
  } catch {
    throw Object.assign(new Error('Invalid URL.'), { status: 400 })
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw Object.assign(new Error('Only http and https URLs are allowed.'), { status: 400 })
  }

  if (parsed.username || parsed.password) {
    throw Object.assign(new Error('URLs with credentials are not allowed.'), { status: 400 })
  }

  const hostname = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase()
  if (!hostname || BLOCKED_HOSTS.has(hostname) || hostname.endsWith('.localhost') || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
    throw Object.assign(new Error('That host is not allowed.'), { status: 400 })
  }

  const ipVersion = isIP(hostname)
  if (ipVersion === 4 && isPrivateIpv4(hostname)) {
    throw Object.assign(new Error('Private IP addresses are not allowed.'), { status: 400 })
  }
  if (ipVersion === 6 && isPrivateIpv6(hostname)) {
    throw Object.assign(new Error('Private IP addresses are not allowed.'), { status: 400 })
  }

  return parsed
}
