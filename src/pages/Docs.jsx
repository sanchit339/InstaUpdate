import { useMemo } from 'react'
import CodeBlock from '../components/CodeBlock.jsx'
import { apiOrigin } from '../lib/api.js'

export default function Docs() {
  const origin = useMemo(() => apiOrigin() || 'https://your-domain.com', [])
  const extract = `${origin}/api/v1/extract?url=https://www.instagram.com/p/SHORTCODE/`

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-notion-text-light">API</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">Documentation</h1>
      <p className="mt-3 text-sm leading-relaxed text-notion-text-light">
        InstaUpdate is a free, keyless REST API. Send a public URL, get structured metadata back. Hosted instances
        share a fair-use limit; self-host if you need more.
      </p>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Extract</h2>
        <p className="mt-2 text-sm text-notion-text-light">
          <code className="rounded bg-notion-surface px-1.5 py-0.5 font-mono text-[13px]">GET /api/v1/extract</code>
        </p>
        <div className="mt-4 overflow-hidden rounded-xl border border-notion-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-notion-surface text-xs uppercase tracking-wider text-notion-text-light">
              <tr>
                <th className="px-4 py-2 font-medium">Query</th>
                <th className="px-4 py-2 font-medium">Required</th>
                <th className="px-4 py-2 font-medium">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-notion-border">
                <td className="px-4 py-3 font-mono text-[13px]">url</td>
                <td className="px-4 py-3">Yes</td>
                <td className="px-4 py-3 text-notion-text-light">
                  Public http(s) URL. Instagram posts work best; any Open Graph page is accepted.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="text-lg font-semibold">Examples</h2>
        <CodeBlock label="curl" code={`curl "${extract}"`} />
        <CodeBlock
          label="JavaScript"
          code={`const res = await fetch(
  "${origin}/api/v1/extract?url=" + encodeURIComponent(url)
)
const json = await res.json()
console.log(json.data.likes, json.data.image)`}
        />
        <CodeBlock
          label="Python"
          code={`import urllib.parse, urllib.request, json

qs = urllib.parse.urlencode({"url": url})
with urllib.request.urlopen(f"${origin}/api/v1/extract?{qs}") as r:
    data = json.load(r)
print(data["data"]["username"], data["data"]["likes"])`}
        />
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Response</h2>
        <CodeBlock
          code={`{
  "success": true,
  "data": {
    "url": "https://www.instagram.com/p/…",
    "title": "Name (@user) • Instagram",
    "description": "163 likes, 7 comments - user on …",
    "image": "https://…",
    "site_name": "Instagram",
    "author": "user",
    "username": "user",
    "favicon": "https://…",
    "likes": "163",
    "comments": "7"
  },
  "meta": { "cached": false, "source": "direct" }
}`}
        />
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Limits & errors</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-notion-text-light">
          <li>60 requests per hour per IP on a public instance. Remaining quota is in <code>X-RateLimit-*</code> headers.</li>
          <li>Successful lookups are cached for 5 minutes.</li>
          <li>
            <code>400</code> invalid or private URL · <code>422</code> no metadata · <code>429</code> rate limited ·{' '}
            <code>502</code> upstream failed
          </li>
          <li>Private IPs and credentialed URLs are blocked (SSRF protection).</li>
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">What this is not</h2>
        <p className="mt-2 text-sm leading-relaxed text-notion-text-light">
          This is not the official Instagram Graph API. It reads public Open Graph tags (and a metadata fallback)
          from pages that are already public. Instagram often serves a login wall instead of post OG tags; in that
          case you get a <code>422</code>. Operators who want official previews can set <code>META_ACCESS_TOKEN</code> for
          Instagram oEmbed. Respect Instagram’s terms, don’t scrape at volume, and don’t use this for private
          account data — it won’t work, and you shouldn’t try.
        </p>
      </section>
    </div>
  )
}
