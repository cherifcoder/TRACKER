const ITEMS = [
  { id: 'home', label: 'Accueil', icon: '⌂' },
  { id: 'habits', label: 'Habitudes', icon: '◎' },
  { id: 'history', label: 'Historique', icon: '☰' },
  { id: 'success', label: 'Succès', icon: '★' },
]

export default function BottomNav({ page, onNavigate }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-xl items-center justify-around rounded-full border border-white/60 bg-white/85 p-1.5 shadow-[0_12px_40px_-12px_rgba(15,40,30,0.35)] backdrop-blur-xl">
        {ITEMS.map((it) => {
          const active = page === it.id
          return (
            <button key={it.id} onClick={() => onNavigate(it.id)} aria-current={active}
              className={`relative flex flex-col items-center gap-0.5 rounded-full px-4 py-2 text-[11px] font-semibold transition sm:px-6 ${active ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30' : 'text-slate-500 hover:text-emerald-700'}`}>
              <span className="text-lg leading-none">{it.icon}</span>{it.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
