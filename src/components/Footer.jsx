import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer className="border-t border-notion-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2">
          <Logo className="h-6 w-6" />
          <p className="text-sm text-notion-text-light">
            InstaUpdate is completely free. No accounts, no keys, no paid plans.
          </p>
        </div>
        <div className="flex gap-4 text-sm text-notion-text-light">
          <Link to="/playground" className="hover:text-notion-text">
            Playground
          </Link>
          <Link to="/docs" className="hover:text-notion-text">
            API docs
          </Link>
        </div>
      </div>
    </footer>
  )
}
