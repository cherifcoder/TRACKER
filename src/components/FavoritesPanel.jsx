import { useMemo, useState } from 'react'

const FILTERS = [
  { id: 'all', label: 'Tous' }, { id: 'quran', label: '📿 Coran' },
  { id: 'hadith', label: '📜 Hadiths' }, { id: 'book', label: '📚 Livres' },
]
const itemText = (f) => f.type === 'quran' ? `${f.arabic || ''} ${f.translation || ''}` : f.type === 'hadith' ? f.text : `${f.quote} ${f.book} ${f.author}`

export default function FavoritesPanel({ favorites, removeFavorite }) {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const visible = useMemo(() => favorites.filter(f =>
    (filter === 'all' || f.type === filter) && itemText(f).toLowerCase().includes(search.toLowerCase())), [favorites, filter, search])

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-extrabold">💾 Favoris (hors ligne)</h2>
        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">{favorites.length}</span>
        <span className="text-xs text-slate-400">Versets, hadiths et citations de livres — consultables sans internet, stockés dans localStorage.</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {FILTERS.map(f => <button key={f.id} onClick={() => setFilter(f.id)} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${filter === f.id ? 'bg-slate-900 text-white' : 'bg-white ring-1 ring-slate-200'}`}>{f.label}</button>)}
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher…" className="ml-auto w-44 rounded-full bg-white px-4 py-1.5 text-sm ring-1 ring-slate-200" />
      </div>
      {visible.length === 0 && <p className="mt-4 rounded-3xl bg-white p-8 text-center text-sm text-slate-400 ring-1 ring-slate-900/5">Aucun favori pour le moment. Touchez ♡ sur un verset, un hadith ou une citation du jour pour le retrouver ici, même hors ligne.</p>}
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {visible.map(f => (
          <article key={f.key} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold">{f.type === 'quran' ? '📿 Coran' : f.type === 'hadith' ? '📜 Hadith' : '📚 Livre'}</span>
              <span className="text-slate-400">ajouté le {f.addedAt}</span>
              <button onClick={() => removeFavorite(f.key)} className="ml-auto rounded-full bg-rose-50 px-2.5 py-1 font-semibold text-rose-600 hover:bg-rose-100">Retirer</button>
            </div>
            {f.type === 'quran' && <><p dir="rtl" lang="ar" className="mt-2 text-right font-serif text-lg">{f.arabic}</p><p className="mt-1 text-sm text-slate-600">« {f.translation} »</p><p className="mt-1 text-xs font-semibold text-emerald-700">{f.reference}</p></>}
            {f.type === 'hadith' && <>{f.translationFr ? <><p className="mt-2 text-sm leading-relaxed text-slate-800">🇫🇷 « {f.translationFr} »</p><p className="mt-1 text-xs italic text-slate-400">EN · {f.text}</p></> : <p className="mt-2 text-sm leading-relaxed text-slate-700">« {f.text} »</p>}<p className="mt-1 text-xs font-semibold text-emerald-700">{f.source}{f.narrator ? ` · ${f.narrator}` : ''}</p></>}
            {f.type === 'book' && <><p className="mt-2 font-serif italic text-slate-800">« {f.quote} »</p>{f.translationFr && <p className="mt-1 text-sm text-slate-600">🇫🇷 « {f.translationFr} »</p>}<p className="mt-1 text-xs font-semibold text-indigo-600">{f.book}{f.author ? ` · ${f.author}` : ''}</p></>}
          </article>
        ))}
      </div>
    </div>
  )
}
