import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, KeyRound, CreditCard, Gauge, Code2, Heart, Image } from 'lucide-react'
import CodeBlock from '../components/CodeBlock.jsx'
import { extractEndpoint } from '../lib/api.js'

const features = [
  {
    icon: KeyRound,
    title: 'No API key',
    body: 'Call the endpoint from a browser, script, or backend. CORS is open.',
  },
  {
    icon: CreditCard,
    title: 'No paid plan',
    body: 'There is no Pro tier hiding behind this. The product is the free API.',
  },
  {
    icon: Heart,
    title: 'Instagram stats',
    body: 'Pull likes, comments, username, caption, and the preview image from a post URL.',
  },
  {
    icon: Image,
    title: 'Any public link',
    body: 'Works as a general Open Graph extractor too — titles, images, descriptions.',
  },
]

export default function Home() {
  const [url, setUrl] = useState('')
  const navigate = useNavigate()

  const sample = 'https://www.instagram.com/p/SHORTCODE/'
  const curl = `curl "${extractEndpoint(sample)}"`

  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-notion-border bg-notion-surface px-3 py-1 text-xs font-medium text-notion-text-light">
            Completely free public API
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-notion-text sm:text-5xl">
            Instagram metadata,
            <br />
            without the Instagram API.
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-[16px] leading-relaxed text-notion-text-light">
            Paste a post URL. Get likes, comments, images, and Open Graph JSON when the page publishes them. No signup, no key, no credit card — ever.
          </p>

          <form
            className="mx-auto mt-8 flex max-w-xl gap-2 rounded-xl border border-notion-border bg-white p-1.5 shadow-sm"
            onSubmit={(e) => {
              e.preventDefault()
              if (!url.trim()) {
                navigate('/playground')
                return
              }
              navigate(`/playground?url=${encodeURIComponent(url.trim())}`)
            }}
          >
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste an Instagram post URL"
              className="min-w-0 flex-1 rounded-lg bg-transparent px-3 py-2.5 text-sm outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#37352f] px-4 py-2 text-sm font-medium text-white hover:bg-black"
            >
              Fetch
              <ArrowRight size={14} />
            </button>
          </form>

          <div className="mt-4 flex justify-center gap-4 text-sm">
            <Link to="/docs" className="text-notion-text-light hover:text-notion-text">
              Read the API docs
            </Link>
            <span className="text-notion-border">·</span>
            <Link to="/playground" className="text-notion-text-light hover:text-notion-text">
              Open playground
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-3xl">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-notion-text-light">
            <Code2 size={12} />
            One GET request
          </div>
          <CodeBlock code={curl} />
        </div>
      </section>

      <section className="border-t border-notion-border bg-notion-surface/60">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {features.map((feature) => (
            <div key={feature.title} className="rounded-2xl border border-notion-border bg-white p-5">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-notion-border bg-notion-surface">
                <feature.icon size={16} />
              </div>
              <h2 className="text-sm font-semibold">{feature.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-notion-text-light">{feature.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Fair-use, not a paywall.</h2>
            <p className="mt-3 text-sm leading-relaxed text-notion-text-light">
              The API is public and free. To keep it that way for everyone, each IP gets 60 requests per hour. Responses are cached for a few minutes. That is the whole business model: there isn’t one.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                'GET /api/v1/extract?url=…',
                'JSON with likes, comments, image, author',
                'Rate-limit headers on every response',
                'Self-host in one command if you want your own instance',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Gauge size={14} className="mt-0.5 text-[#e1306c]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <CodeBlock
            code={`{
  "success": true,
  "data": {
    "url": "https://www.instagram.com/p/…",
    "title": "Name (@user) • Instagram",
    "username": "user",
    "likes": "163",
    "comments": "7",
    "image": "https://…",
    "description": "163 likes, 7 comments - user on…"
  }
}`}
          />
        </div>
      </section>
    </div>
  )
}
