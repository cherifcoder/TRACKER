import { useMemo } from 'react'
import { computeProgress, formatTotal, computeStreak } from '../utils/stats.js'
import { computeBookProgress } from '../utils/reading.js'
import FavoritesPanel from '../components/FavoritesPanel.jsx'

export default function SuccessPage({ habits, entries, books, favorites, removeFavorite }) {
  const reached = habits.filter(h => h.kind === 'good' && computeProgress(h, entries).status === 'reached')
  const streaks = habits.map(h => ({ h, s: computeStreak(h, entries) })).filter(x => x.s >= 3).sort((a, b) => b.s - a.s)
  const finishedBooks = books.filter(b => computeBookProgress(b).status === 'finished')
  const totalPages = books.reduce((sum, b) => sum + computeBookProgress(b).pagesRead, 0)
  const activeDays = useMemo(() => new Set(entries.map(e => e.date)).size, [entries])
  const tiles = [
    ['🎉 Objectifs atteints', reached.length], ['🔥 Jours actifs', activeDays],
    ['📝 Saisies totales', entries.length], ['📖 Pages lues', totalPages],
    ['💾 Favoris offline', favorites.length], ['📚 Livres terminés', finishedBooks.length],
  ]

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Succès</h1>
      <p className="text-sm text-slate-400">Vos victoires, vos séries… et vos favoris hors ligne.</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map(([label, v]) => <div key={label} className="rounded-[1.75rem] bg-white p-5 shadow-sm ring-1 ring-slate-900/5"><p className="text-3xl font-extrabold">{v}</p><p className="mt-1 text-xs text-slate-500">{label}</p></div>)}
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <section className="rounded-[1.75rem] bg-gradient-to-br from-amber-100 to-amber-50 p-5 ring-1 ring-amber-200/60">
          <h2 className="font-extrabold">🏆 Objectifs atteints (période en cours)</h2>
          {reached.length === 0 ? <p className="mt-2 text-sm text-slate-500">Pas encore cette période — vos objectifs chiffrés en cours sont sur l'Accueil.</p>
            : <ul className="mt-2 space-y-1.5 text-sm">{reached.map(h => <li key={h.id} className="flex justify-between"><span className="font-semibold">🎉 {h.name}</span><span className="text-slate-500">{formatTotal(h, computeProgress(h, entries))}</span></li>)}</ul>}
        </section>
        <section className="rounded-[1.75rem] bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
          <h2 className="font-extrabold">🔥 Séries en feu (≥ 3 jours)</h2>
          {streaks.length === 0 ? <p className="mt-2 text-sm text-slate-400">Aucune série de 3 jours pour le moment.</p>
            : <ul className="mt-2 space-y-1.5 text-sm">{streaks.map(({ h, s }) => <li key={h.id} className="flex justify-between"><span className="font-semibold">{h.name}</span><span className="font-bold text-orange-600">{s} jours 🔥</span></li>)}</ul>}
          {finishedBooks.length > 0 && <p className="mt-3 text-sm font-semibold text-emerald-700">📚 Terminés : {finishedBooks.map(b => b.title).join(', ')}</p>}
        </section>
      </div>

      <div className="mt-10"><FavoritesPanel favorites={favorites} removeFavorite={removeFavorite} /></div>
    </div>
  )
}
