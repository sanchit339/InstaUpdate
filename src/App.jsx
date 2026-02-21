import { useState } from 'react'
import { Instagram, Search, Info, Heart, MessageCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import clsx from 'clsx'

function App() {
  const [url, setUrl] = useState('')
  const [isFetching, setIsFetching] = useState(false)
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  const handleFetch = async (e) => {
    e.preventDefault()
    if (!url.trim()) return

    setIsFetching(true)
    setError(null)

    try {
      const response = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`)
      const json = await response.json()

      if (json.status === 'success') {
        const d = json.data
        const descMatch = d.description || ''

        const likesMatch = descMatch.match(/([\d.,kmKMB]+)\s+likes?/i)
        const commentsMatch = descMatch.match(/([\d.,kmKMB]+)\s+comments?/i)
        const usernameMatch = descMatch.match(/-\s+(.+?)\s+on\s+/i)
        const titleMatch = (d.title || '').match(/\(@(.*?)\)/)

        setData({
          site_name: d.publisher || new URL(url).hostname.replace('www.', ''),
          title: d.title || 'No title found',
          description: d.description || '',
          url: d.url || url,
          image: d.image?.url || d.logo?.url || '',
          author: usernameMatch ? usernameMatch[1] : (titleMatch ? titleMatch[1] : d.author || ''),
          favicon: d.logo?.url || 'https://www.google.com/s2/favicons?domain=' + new URL(url).hostname,
          likes: likesMatch ? likesMatch[1] : null,
          comments: commentsMatch ? commentsMatch[1] : null,
        })
      } else {
        throw new Error(json.message || 'Failed to fetch metadata')
      }
    } catch (err) {
      console.error(err)
      setError(err.message || 'Network error occurred')
      setData(null)
    } finally {
      setIsFetching(false)
    }
  }

  return (
    <div className="min-h-screen bg-white text-[#37352f] font-[Inter,sans-serif]">
      {/* Notion-style minimal header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-[rgba(55,53,47,0.09)] px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="bg-[#f7f7f5] p-1.5 rounded-md border border-[rgba(55,53,47,0.09)] shadow-sm">
            <Instagram size={20} className="text-[#e1306c]" />
          </div>
          <h1 className="font-semibold text-lg tracking-tight">Instagram Link Viewer</h1>
        </div>

        {/* URL Input Section */}
        <form onSubmit={handleFetch} className="relative w-full max-w-lg">
          <div className="relative group flex items-center">
            <div className="absolute left-3 text-[rgba(55,53,47,0.4)] group-focus-within:text-[#37352f] transition-colors">
              <Search size={16} />
            </div>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste Instagram post URL..."
              className="w-full bg-[#f7f7f5] hover:bg-[#efefed] focus:bg-white border border-[rgba(55,53,47,0.09)] focus:border-[rgba(55,53,47,0.2)] focus:shadow-[0_0_0_2px_rgba(55,53,47,0.05)] rounded-lg py-2 pl-9 pr-4 text-sm outline-none transition-all"
              required
            />
            <button
              type="submit"
              disabled={isFetching}
              className="absolute right-1.5 top-1 bottom-1 px-3 bg-white border border-[rgba(55,53,47,0.09)] rounded-md text-xs font-medium hover:bg-[#f7f7f5] active:bg-[#efefed] transition-colors disabled:opacity-50"
            >
              {isFetching ? 'Fetching...' : 'Fetch'}
            </button>
          </div>
        </form>
      </header>

      {error && (
        <div className="max-w-6xl mx-auto px-6 mt-4">
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg border border-red-100 text-sm">
            <span className="font-semibold">Error: </span> {error}
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-6 py-8">
        {!data && !isFetching && !error && (
          <div className="h-[60vh] flex flex-col items-center justify-center text-center max-w-sm mx-auto opacity-60">
            <Instagram size={48} className="mb-4 text-[rgba(55,53,47,0.4)]" />
            <h2 className="text-xl font-medium mb-2">No data yet</h2>
            <p className="text-sm">Paste an Instagram link above to simulate fetching OpenGraph metadata and viewing the link preview.</p>
          </div>
        )}

        {isFetching && (
          <div className="h-[60vh] flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-[rgba(55,53,47,0.2)] border-t-[#37352f]"></div>
            <p className="mt-4 text-sm font-medium opacity-60">Extracting metadata...</p>
          </div>
        )}

        {data && !isFetching && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex flex-col lg:flex-row gap-8"
          >
            {/* Left Column: Link Preview Visual */}
            <section className="flex-1 shrink-0 lg:max-w-md w-full">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center justify-center w-5 h-5 rounded bg-[#f7f7f5] border border-[rgba(55,53,47,0.09)]">
                  <span className="text-xs">👁️</span>
                </div>
                <h2 className="font-semibold text-sm text-[rgba(55,53,47,0.65)] uppercase tracking-wider">Preview Card</h2>
              </div>

              <div className="bg-[#f7f7f5] p-6 md:p-8 rounded-2xl border border-[rgba(55,53,47,0.09)] flex items-center justify-center relative overflow-hidden">
                {/* iMessage style chat bubble background */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#e1e2e5]/30 to-[#f0f1f3]/50" />

                {/* Visual Card (WhatsApp/iMessage style) */}
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1, type: "spring", stiffness: 300, damping: 20 }}
                  className="w-full max-w-[320px] bg-[#e5e5ea] dark:bg-[#262628] rounded-[20px] overflow-hidden shadow-sm relative z-10 self-end mr-2"
                >
                  <div className="bg-[#0b0b0b] w-full aspect-[4/5] relative">
                    <img src={data.image} alt={data.title} className="w-full h-full object-cover" />
                    {/* Top overlay with icon */}
                    <div className="absolute top-0 inset-x-0 p-3 bg-gradient-to-b from-black/60 to-transparent flex items-center gap-2">
                      <img src={data.favicon} className="w-4 h-4 rounded-sm" alt="Instagram" />
                      <span className="text-white text-xs font-medium drop-shadow-md">Instagram</span>
                    </div>
                  </div>
                  <div className="p-3 bg-white/95 backdrop-blur-sm border-t border-black/5">
                    <h3 className="text-[15px] font-semibold leading-tight mb-1 line-clamp-1">{data.title}</h3>
                    <p className="text-[13px] text-gray-500 leading-snug line-clamp-2">{data.description}</p>
                    <p className="text-[11px] text-gray-400 mt-1.5 uppercase tracking-wide">{new URL(data.url).hostname}</p>
                  </div>
                </motion.div>

                {/* Extracted Metrics (Likes & Comments) underneath the bubble */}
                {(data.likes || data.comments) && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4, type: "spring" }}
                    className="absolute bottom-5 left-0 right-0 flex justify-center z-10 pointer-events-none"
                  >
                    <div className="flex items-center gap-3 bg-white/95 backdrop-blur-md px-4 py-2 rounded-full border border-black/5 shadow-md text-[13px] text-gray-700 pointer-events-auto">
                      {data.likes && (
                        <div className="flex items-center gap-1.5" title="Likes">
                          <Heart size={14} className="text-rose-500 fill-rose-500/20" />
                          <span className="font-semibold">{data.likes}</span>
                        </div>
                      )}

                      {data.likes && data.comments && (
                        <div className="w-[1px] h-3 bg-gray-300"></div>
                      )}

                      {data.comments && (
                        <div className="flex items-center gap-1.5" title="Comments">
                          <MessageCircle size={14} className="text-blue-500 fill-blue-500/20" />
                          <span className="font-semibold">{data.comments}</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* iMessage Tail */}
                <svg className="absolute bottom-[32px] right-[24px] md:right-[32px] w-[20px] h-[20px] text-[#e5e5ea] dark:text-[#262628] z-10" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M20 20V0C20 11.0457 11.0457 20 0 20H20Z" />
                </svg>
              </div>
            </section>

            {/* Right Column: JSON Metadata */}
            <section className="flex-[1.5] w-full">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center justify-center w-5 h-5 rounded bg-[#f7f7f5] border border-[rgba(55,53,47,0.09)]">
                  <span className="text-xs">{"{ }"}</span>
                </div>
                <h2 className="font-semibold text-sm text-[rgba(55,53,47,0.65)] uppercase tracking-wider">Raw Payload</h2>
              </div>

              <div className="bg-[#2f2f2f] text-[#e0e0e0] font-mono text-[13px] leading-relaxed p-5 rounded-xl border border-[rgba(55,53,47,0.09)] shadow-sm overflow-x-auto">
                <pre>
                  <code>{JSON.stringify(data, null, 2)}</code>
                </pre>
              </div>
            </section>
          </motion.div>
        )}
      </main>
    </div>
  )
}

export default App
