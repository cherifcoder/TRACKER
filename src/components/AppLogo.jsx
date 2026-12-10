import { useId } from 'react'

function LogoIcon({ size, uid }) {
  return (
    <svg width={size} height={size} viewBox="0 0 108 108" role="img" aria-label="TRACKER" className="shrink-0 drop-shadow-md">
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect width="108" height="108" rx="26" fill={`url(#${uid})`} />
      <circle cx="54" cy="54" r="31" fill="none" stroke="#ffffff" strokeWidth="8" opacity="0.95" />
      <circle cx="54" cy="54" r="17" fill="none" stroke="#ffffff" strokeWidth="5" opacity="0.45" />
      <circle cx="54" cy="54" r="8.5" fill="#fbbf24" />
      <path d="M39 55 L50 66 L71 40" fill="none" stroke="#064e3b" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Logo unifié TRACKER.
 * variant="light"    : icône + TRACKER / Habit & Goal Tracker en clair (sur fond emeraude)
 * variant="dark"     : icône + textes foncés (sur fond clair)
 * variant="iconOnly" : icône seule (en-tête, favicon, avatar)
 */
export default function AppLogo({ size = 44, variant = 'iconOnly', className = '' }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '') + '-g'
  if (variant === 'iconOnly') return <span className={className}><LogoIcon size={size} uid={uid} /></span>
  const textSize = Math.max(15, size * 0.42)
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <LogoIcon size={size} uid={uid} />
      <span className="leading-tight">
        <span className={`block font-extrabold tracking-tight ${variant === 'light' ? 'text-white' : 'text-slate-900'}`} style={{ fontSize: textSize }}>TRACKER</span>
        <span className={`block text-[11px] font-medium ${variant === 'light' ? 'text-emerald-100/80' : 'text-slate-400'}`}>Habit &amp; Goal Tracker</span>
      </span>
    </span>
  )
}
