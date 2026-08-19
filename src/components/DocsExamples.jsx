import { useMemo } from 'react'
import CodeBlock from './CodeBlock.jsx'
import { apiOrigin } from '../lib/api.js'

export default function DocsExamples() {
  const origin = useMemo(() => apiOrigin() || 'https://your-domain.com', [])
  const extract = `${origin}/api/v1/extract?url=https://www.instagram.com/p/SHORTCODE/`

  return (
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
  )
}
