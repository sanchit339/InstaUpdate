import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Copy, Check } from 'lucide-react'
import { motion } from 'framer-motion'
import PreviewCard from '../components/PreviewCard.jsx'
import { extractEndpoint, extractUrl } from '../lib/api.js'

export default function Playground() {
  const [params] = useSearchParams()
  const [url, setUrl] = useState(params.get('url') || '')
  const [isFetching, setIsFetching] = useState(false)
  const [data, setData] = useState(null)
  const [meta, setMeta] = useState(null)
  const [rateLimit, setRateLimit] = useState(null)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  const runExtract = async (target) => {
    const next = (target || '').trim()
    if (!next) return

    setIsFetching(true)
    setError(null)

    try {
      const result = await extractUrl(next)
      setData(result.data)
      setMeta(result.meta)
      setRateLimit(result.rateLimit)
    } catch (err) {
      setError(err.message || 'Network error occurred')
      setData(null)
      setMeta(null)
      if (err.rateLimit) setRateLimit(err.rateLimit)
    } finally {
      setIsFetching(false)
    }
  }

  useEffect(() => {
    const initial = params.get('url')
    if (initial) runExtract(initial)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const copyJson = async () => {
    if (!data) return
    await navigator.clipboard.writeText(JSON.stringify({ success: true, data, meta }, null, 2))
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Playground</h1>
          <p className="mt-1 text-sm text-notion-text-light">
            Hit the same free API your app would call. No key required.
          </p>
        </div>
        {rateLimit?.remaining != null && (
          <p className="text-xs text-notion-text-light">
            {rateLimit.remaining}/{rateLimit.limit || '60'} requests left this hour
          </p>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          runExtract(url)
        }}
        className="relative mb-8"
      >
        <div className="relative flex items-center">
          <Search size={16} className="absolute left-3 text-[rgba(55,53,47,0.4)]" />
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste Instagram post URL..."
            className="w-full rounded-xl border border-notion-border bg-notion-surface py-3 pl-9 pr-24 text-sm outline-none transition-all hover:bg-[#efefed] focus:border-[rgba(55,53,47,0.2)] focus:bg-white focus:shadow-[0_0_0_2px_rgba(55,53,47,0.05)]"
            required
          />
          <button
            type="submit"
            disabled={isFetching}
            className="absolute right-1.5 top-1.5 bottom-1.5 rounded-lg border border-notion-border bg-white px-3 text-xs font-medium hover:bg-notion-surface disabled:opacity-50"
          >
            {isFetching ? 'Fetching…' : 'Fetch'}
          </button>
        </div>
      </form>

      {error && (
        <div className="mb-6 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          <span className="font-semibold">Error: </span>
          {error}
        </div>
      )}

      {!data && !isFetching && !error && (
        <div className="flex h-[48vh] flex-col items-center justify-center text-center opacity-60">
          <h2 className="mb-2 text-xl font-medium">No data yet</h2>
          <p className="max-w-sm text-sm">
            Paste an Instagram link to fetch Open Graph metadata, likes, and comments through the free API.
          </p>
        </div>
      )}

      {isFetching && (
        <div className="flex h-[48vh] flex-col items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[rgba(55,53,47,0.2)] border-t-[#37352f]" />
          <p className="mt-4 text-sm font-medium opacity-60">Extracting metadata…</p>
        </div>
      )}

      {data && !isFetching && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col gap-8 lg:flex-row"
        >
          <section className="w-full shrink-0 flex-1 lg:max-w-md">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-notion-text-light">
              Preview card
            </h2>
            <PreviewCard data={data} />
          </section>

          <section className="w-full flex-[1.5]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-notion-text-light">
                API response
              </h2>
              <button
                type="button"
                onClick={copyJson}
                className="inline-flex items-center gap-1.5 rounded-md border border-notion-border bg-white px-2 py-1 text-[11px] font-medium hover:bg-notion-surface"
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
            </div>
            <p className="mb-3 truncate font-mono text-[11px] text-notion-text-light">
              GET {extractEndpoint(url)}
              {meta?.source ? ` · source ${meta.source}` : ''}
              {meta?.cached ? ' · cached' : ''}
            </p>
            <div className="overflow-x-auto rounded-xl border border-notion-border bg-[#2f2f2f] p-5 font-mono text-[13px] leading-relaxed text-[#e0e0e0] shadow-sm">
              <pre>
                <code>{JSON.stringify({ success: true, data, meta }, null, 2)}</code>
              </pre>
            </div>
          </section>
        </motion.div>
      )}
    </div>
  )
}
