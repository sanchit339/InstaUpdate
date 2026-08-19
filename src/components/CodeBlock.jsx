import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

export default function CodeBlock({ code, label = 'Copy' }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#1f1f1f] text-left shadow-sm">
      <button
        type="button"
        onClick={copy}
        className="absolute right-2 top-2 inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-medium text-white/80 hover:bg-white/10"
      >
        {copied ? <Check size={12} /> : <Copy size={12} />}
        {copied ? 'Copied' : label}
      </button>
      <pre className="overflow-x-auto p-4 pr-24 font-mono text-[13px] leading-relaxed text-[#e8e6e3]">
        <code>{code}</code>
      </pre>
    </div>
  )
}
