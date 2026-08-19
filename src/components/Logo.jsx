export default function Logo({ className = 'w-7 h-7' }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#f7f7f5" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="7.5" stroke="rgba(55,53,47,0.12)" />
      <path
        d="M10 15.5c0-2.5 2-4.5 4.5-4.5h3"
        stroke="#37352f"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M22 16.5c0 2.5-2 4.5-4.5 4.5h-3"
        stroke="#37352f"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="21.2" cy="11.2" r="2.1" fill="#e1306c" />
    </svg>
  )
}
