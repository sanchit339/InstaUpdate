import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import Logo from './Logo.jsx'
import { cn } from '../lib/cn.js'

const links = [
  { href: '/playground', label: 'Playground' },
  { href: '/docs', label: 'Docs' },
]

function TryItButton({ className, onClick }) {
  return (
    <a
      href="/playground"
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center rounded-md bg-[#37352f] px-3 py-1.5 text-sm font-medium !text-white hover:bg-black',
        className,
      )}
    >
      Try it free
    </a>
  )
}

export default function Header({ currentPath = '/' }) {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-20 border-b border-notion-border bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <a href="/" className="flex min-w-0 items-center gap-2.5" onClick={() => setOpen(false)}>
          <Logo />
          <span className="text-[15px] font-semibold tracking-tight text-notion-text">InstaUpdate</span>
          <span className="hidden rounded-full border border-notion-border bg-notion-surface px-2 py-0.5 text-[11px] font-medium text-notion-text-light sm:inline">
            Free forever
          </span>
        </a>

        <div className="flex shrink-0 items-center gap-2">
          <nav className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-md px-3 py-1.5 text-sm transition-colors',
                  currentPath === link.href || currentPath.startsWith(`${link.href}/`)
                    ? 'bg-notion-surface text-notion-text'
                    : 'text-notion-text-light hover:bg-notion-surface hover:text-notion-text',
                )}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <TryItButton />

          <button
            type="button"
            className="rounded-md p-2 text-notion-text md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-notion-border bg-white px-4 py-3 md:hidden">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-md px-3 py-2 text-sm text-notion-text hover:bg-notion-surface"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </header>
  )
}
