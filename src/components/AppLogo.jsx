import { useId } from 'react'

/**
 * Logo officiel TRACKER — cible émeraude, coche blanche, accent doré.
 * Squircle vif #12946E → #108A68, deux anneaux blancs concentriques,
 * disque central vert foncé #064E3B avec check blanc, pastille dorée #FACC15 à gauche.
 * Lisible de 16 px (favicon) à l'icône d'écran d'accueil.
 */
function LogoIcon({ size, uid }) {
  return (
    <svg width={size} height={size} viewBox="0 0 108 108" role="img" aria-label="TRACKER" className="shrink-0 drop-shadow-md">
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#12946E" />
          <stop offset="100%" stopColor="#108A68" />
        </linearGradient>
      </defs>
      <rect width="108" height="108" rx="26" fill={`url(#${uid})`} />
      {/* Anneau externe */}
      <circle cx="54" cy="54" r="31" fill="none" stroke="#ffffff" strokeWidth="8" />
      {/* Anneau interne */}
      <circle cx="54" cy="54" r="20" fill="none" stroke="#ffffff" strokeWidth="5" />
      {/* Disque central vert foncé */}
      <circle cx="54" cy="54" r="12.5" fill="#064E3B" />
      {/* Accent doré à gauche du disque */}
      <circle cx="39.5" cy="54" r="4.6" fill="#FACC15" stroke="#12946E" strokeWidth="1.6" />
      {/* Coche blanche dynamique dans le disque */}
      <path d="M47.6 54.4 L52.4 59.2 L61.4 48.6" fill="none" stroke="#ffffff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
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
