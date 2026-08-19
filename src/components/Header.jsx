import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import Logo from './Logo.jsx'
import { cn } from '../lib/cn.js'

const links = [
  { to: '/playground', label: 'Playground' },
  { to: '/docs', label: 'Docs' },
]

export default function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-20 border-b border-notion-border bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <Logo />
          <span className="text-[15px] font-semibold tracking-tight">InstaUpdate</span>
          <span className="hidden rounded-full border border-notion-border bg-notion-surface px-2 py-0.5 text-[11px] font-medium text-notion-text-light sm:inline">
            Free forever
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'rounded-md px-3 py-1.5 text-sm transition-colors',
                  isActive
                    ? 'bg-notion-surface text-notion-text'
                    : 'text-notion-text-light hover:bg-notion-surface hover:text-notion-text',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/playground"
            className="ml-2 rounded-md bg-[#37352f] px-3 py-1.5 text-sm font-medium text-white hover:bg-black"
          >
            Try it free
          </Link>
        </nav>

        <button
          type="button"
          className="rounded-md p-2 text-notion-text md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-notion-border bg-white px-4 py-3 md:hidden">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className="block rounded-md px-3 py-2 text-sm text-notion-text hover:bg-notion-surface"
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  )
}
