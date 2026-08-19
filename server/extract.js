import * as cheerio from 'cheerio'
import { assertPublicHttpUrl } from './ssrf.js'

const FETCH_TIMEOUT_MS = 12_000
const MAX_HTML_BYTES = 1_500_000

const CRAWLER_UA =
  'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'

const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'

function isInstagramUrl(pageUrl) {
  try {
    const host = new URL(pageUrl).hostname.replace(/^www\./, '').toLowerCase()
    return host === 'instagram.com' || host.endsWith('.instagram.com')
  } catch {
    return false
  }
}

function instagramEmbedUrl(pageUrl) {
  try {
    const parts = new URL(pageUrl).pathname.split('/').filter(Boolean)
    const idx = parts.findIndex((part) => ['p', 'reel', 'tv'].includes(part))
    if (idx === -1 || !parts[idx + 1]) return null
    return `https://www.instagram.com/p/${parts[idx + 1]}/embed/captioned/`
  } catch {
    return null
  }
}

function metaContent($, keys) {
  for (const key of keys) {
    const value =
      $(`meta[property="${key}"]`).attr('content') ||
      $(`meta[name="${key}"]`).attr('content')
    if (value) return value.trim()
  }
  return ''
}

function absoluteUrl(maybeUrl, base) {
  if (!maybeUrl) return ''
  try {
    return new URL(maybeUrl, base).toString()
  } catch {
    return maybeUrl
  }
}

function parseStats(description = '', title = '') {
  const likesMatch = description.match(/([\d.,kmKMB]+)\s+likes?/i)
  const commentsMatch = description.match(/([\d.,kmKMB]+)\s+comments?/i)
  const usernameMatch = description.match(/-\s+(.+?)\s+on\s+/i)
  const titleMatch = title.match(/\(@([^)]+)\)/)

  return {
    likes: likesMatch ? likesMatch[1] : null,
    comments: commentsMatch ? commentsMatch[1] : null,
    username: usernameMatch ? usernameMatch[1] : titleMatch ? titleMatch[1] : null,
  }
}

function hostOf(pageUrl) {
  try {
    return new URL(pageUrl).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

function parseOpenGraph(html, pageUrl) {
  const $ = cheerio.load(html)
  const title =
    metaContent($, ['og:title', 'twitter:title']) ||
    $('title').first().text().trim()
  const description = metaContent($, ['og:description', 'twitter:description', 'description'])
  const image = absoluteUrl(
    metaContent($, ['og:image', 'og:image:secure_url', 'twitter:image', 'twitter:image:src']),
    pageUrl,
  )
  const canonical = absoluteUrl(
    metaContent($, ['og:url']) || $('link[rel="canonical"]').attr('href'),
    pageUrl,
  )
  const siteName = metaContent($, ['og:site_name'])
  const author = metaContent($, ['author', 'article:author', 'og:article:author'])
  const favicon = absoluteUrl(
    $('link[rel="icon"]').attr('href') ||
      $('link[rel="shortcut icon"]').attr('href') ||
      $('link[rel="apple-touch-icon"]').attr('href'),
    pageUrl,
  )
  const stats = parseStats(description, title)
  const host = hostOf(pageUrl)

  return {
    url: canonical || pageUrl,
    title: title || 'No title found',
    description,
    image,
    site_name: siteName || host,
    author: stats.username || author || '',
    username: stats.username,
    favicon: favicon || (host ? `https://www.google.com/s2/favicons?domain=${host}&sz=64` : ''),
    likes: stats.likes,
    comments: stats.comments,
  }
}

function isGenericInstagram(data) {
  const title = (data.title || '').trim().toLowerCase()
  const desc = (data.description || '').toLowerCase()
  const genericTitle = !title || title === 'instagram' || title.includes('log in') || title === 'no title found'
  const genericDesc =
    !desc ||
    desc.includes('capture and share') ||
    desc.includes('log into instagram') ||
    desc.includes('log in to instagram')
  return genericTitle && genericDesc && !data.likes && !data.comments
}

function isUseful(data, pageUrl) {
  if (!data) return false
  if (isInstagramUrl(pageUrl) && isGenericInstagram(data)) return false
  if (data.image || data.likes || data.comments) return true
  if (data.description && data.description.trim().length > 8) return true
  return Boolean(data.title && data.title !== 'No title found')
}

async function readHtml(response) {
  const length = Number(response.headers.get('content-length') || 0)
  if (length > MAX_HTML_BYTES) {
    throw Object.assign(new Error('Upstream response is too large.'), { status: 502 })
  }

  const reader = response.body?.getReader()
  if (!reader) return response.text()

  const chunks = []
  let received = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    received += value.byteLength
    if (received > MAX_HTML_BYTES) {
      try {
        await reader.cancel()
      } catch {
        // ignore
      }
      throw Object.assign(new Error('Upstream response is too large.'), { status: 502 })
    }
    chunks.push(value)
  }

  return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))).toString('utf8')
}

async function fetchHtml(url, userAgent) {
  const response = await fetch(url, {
    method: 'GET',
    redirect: 'follow',
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: {
      'User-Agent': userAgent,
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
    },
  })

  if (!response.ok) {
    throw Object.assign(new Error(`Upstream responded with ${response.status}.`), { status: 502 })
  }

  const contentType = response.headers.get('content-type') || ''
  if (contentType && !/text\/html|application\/xhtml\+xml|text\/plain/i.test(contentType)) {
    throw Object.assign(new Error('Upstream did not return HTML.'), { status: 422 })
  }

  return readHtml(response)
}

async function extractDirect(pageUrl) {
  const html = await fetchHtml(pageUrl, CRAWLER_UA).catch(() => fetchHtml(pageUrl, BROWSER_UA))
  return parseOpenGraph(html, pageUrl)
}

async function extractMicrolink(pageUrl) {
  const api = new URL('https://api.microlink.io/')
  api.searchParams.set('url', pageUrl)

  const response = await fetch(api, {
    headers: {
      'User-Agent': 'InstaUpdate/1.0',
      ...(process.env.MICROLINK_API_KEY ? { 'x-api-key': process.env.MICROLINK_API_KEY } : {}),
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  })

  const json = await response.json().catch(() => null)
  if (!json || json.status !== 'success') {
    throw Object.assign(new Error(json?.message || 'Metadata provider failed.'), { status: 502 })
  }

  const d = json.data || {}
  const description = d.description || ''
  const title = d.title || ''
  const stats = parseStats(description, title)
  const finalUrl = d.url || pageUrl
  const host = hostOf(finalUrl)

  return {
    url: finalUrl,
    title: title || 'No title found',
    description,
    image: d.image?.url || d.logo?.url || '',
    site_name: d.publisher || host,
    author: stats.username || d.author || '',
    username: stats.username,
    favicon: d.logo?.url || (host ? `https://www.google.com/s2/favicons?domain=${host}&sz=64` : ''),
    likes: stats.likes,
    comments: stats.comments,
  }
}

async function extractInstagramOEmbed(pageUrl) {
  const token = process.env.META_ACCESS_TOKEN
  if (!token) return null

  const api = new URL('https://graph.facebook.com/v21.0/instagram_oembed')
  api.searchParams.set('url', pageUrl)
  api.searchParams.set('access_token', token)
  api.searchParams.set('omitscript', 'true')

  const response = await fetch(api, {
    headers: { 'User-Agent': 'InstaUpdate/1.0' },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  })
  const json = await response.json().catch(() => null)
  if (!response.ok || !json || json.error) {
    throw Object.assign(new Error(json?.error?.message || 'Instagram oEmbed failed.'), { status: 502 })
  }

  const author = json.author_name || ''
  return {
    url: pageUrl,
    title: json.title || (author ? `${author} on Instagram` : 'Instagram'),
    description: json.title || '',
    image: json.thumbnail_url || '',
    site_name: 'Instagram',
    author,
    username: author,
    favicon: 'https://www.instagram.com/static/images/ico/favicon-192.png/68d99ba29cc8.png',
    likes: null,
    comments: null,
  }
}

export async function extractMetadata(rawUrl) {
  const parsed = assertPublicHttpUrl(rawUrl)
  const pageUrl = parsed.toString()
  const attempts = []

  const trySource = async (source, fn) => {
    try {
      const data = await fn()
      if (isUseful(data, pageUrl)) {
        return { data, source }
      }
    } catch (error) {
      attempts.push(`${source}: ${error.message}`)
    }
    return null
  }

  const direct = await trySource('direct', () => extractDirect(pageUrl))
  if (direct) return direct

  if (isInstagramUrl(pageUrl)) {
    const embed = instagramEmbedUrl(pageUrl)
    if (embed) {
      const embedded = await trySource('embed', () => extractDirect(embed))
      if (embedded) return embedded
    }

    const oembed = await trySource('oembed', async () => {
      const data = await extractInstagramOEmbed(pageUrl)
      if (!data) throw new Error('META_ACCESS_TOKEN not set')
      return data
    })
    if (oembed) return oembed
  }

  const microlink = await trySource('microlink', () => extractMicrolink(pageUrl))
  if (microlink) return microlink

  if (isInstagramUrl(pageUrl)) {
    throw Object.assign(
      new Error(
        'Instagram did not expose public metadata for this post (login wall). The API still works for pages that publish Open Graph tags. Operators can set META_ACCESS_TOKEN for official Instagram oEmbed.',
      ),
      { status: 422 },
    )
  }

  throw Object.assign(
    new Error(attempts[0] || 'Failed to extract metadata.'),
    { status: 422 },
  )
}
