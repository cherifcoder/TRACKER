export default function Logo({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 108 108" role="img" aria-label="TRACKER" className="shrink-0 drop-shadow-md">
      <defs>
        <linearGradient id="trk-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect width="108" height="108" rx="26" fill="url(#trk-g)" />
      <circle cx="54" cy="54" r="31" fill="none" stroke="#ffffff" strokeWidth="8" opacity="0.95" />
      <circle cx="54" cy="54" r="17" fill="none" stroke="#ffffff" strokeWidth="5" opacity="0.45" />
      <circle cx="54" cy="54" r="8.5" fill="#fbbf24" />
      <path d="M39 55 L50 66 L71 40" fill="none" stroke="#064e3b" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
