import { Heart, MessageCircle } from 'lucide-react'
import { motion } from 'framer-motion'

export default function PreviewCard({ data }) {
  const host = (() => {
    try {
      return new URL(data.url).hostname
    } catch {
      return ''
    }
  })()

  return (
    <div className="relative flex items-center justify-center overflow-hidden rounded-2xl border border-notion-border bg-notion-surface p-6 md:p-8">
      <div className="absolute inset-0 bg-gradient-to-br from-[#e1e2e5]/30 to-[#f0f1f3]/50" />

      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
        className="relative z-10 w-full max-w-[320px] overflow-hidden rounded-[20px] bg-[#e5e5ea] shadow-sm"
      >
        <div className="relative aspect-[4/5] w-full bg-[#0b0b0b]">
          {data.image ? (
            <img src={data.image} alt={data.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-white/50">No image</div>
          )}
          <div className="absolute inset-x-0 top-0 flex items-center gap-2 bg-gradient-to-b from-black/60 to-transparent p-3">
            {data.favicon ? (
              <img src={data.favicon} className="h-4 w-4 rounded-sm" alt="" />
            ) : null}
            <span className="text-xs font-medium text-white drop-shadow-md">
              {data.site_name || 'Instagram'}
            </span>
          </div>
        </div>
        <div className="border-t border-black/5 bg-white/95 p-3 backdrop-blur-sm">
          <h3 className="mb-1 line-clamp-1 text-[15px] font-semibold leading-tight">{data.title}</h3>
          <p className="line-clamp-2 text-[13px] leading-snug text-gray-500">{data.description}</p>
          <p className="mt-1.5 text-[11px] uppercase tracking-wide text-gray-400">{host}</p>
        </div>
      </motion.div>

      {(data.likes || data.comments) && (
        <div className="absolute bottom-5 left-0 right-0 z-10 flex justify-center">
          <div className="flex items-center gap-3 rounded-full border border-black/5 bg-white/95 px-4 py-2 text-[13px] text-gray-700 shadow-md backdrop-blur-md">
            {data.likes && (
              <div className="flex items-center gap-1.5">
                <Heart size={14} className="fill-rose-500/20 text-rose-500" />
                <span className="font-semibold">{data.likes}</span>
              </div>
            )}
            {data.likes && data.comments && <div className="h-3 w-px bg-gray-300" />}
            {data.comments && (
              <div className="flex items-center gap-1.5">
                <MessageCircle size={14} className="fill-blue-500/20 text-blue-500" />
                <span className="font-semibold">{data.comments}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
