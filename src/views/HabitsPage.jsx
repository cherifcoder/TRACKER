import { useMemo, useRef, useState } from 'react'
import HabitCard from '../components/HabitCard.jsx'
import BookTracker from '../components/BookTracker.jsx'
import DataModal from '../components/DataModal.jsx'

const FILTERS = [
  { id: 'all', label: 'Toutes' }, { id: 'good', label: '🟢 Bonnes' },
  { id: 'bad', label: '🔴 Mauvaises' }, { id: 'counter', label: '🔢 Objectifs chiffrés' },
]
function exportJSON(habits, entries) {
  const blob = new Blob([JSON.stringify({ habits, entries }, null, 2)], { type: 'application/json' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'tracker-export.json'; a.click(); URL.revokeObjectURL(a.href)
}

export default function HabitsPage({ habits, entries, books, booksApi, filtersProps, onNewHabit, onEdit, onDelete, onQuickAdd, onToggleDay, onOpenHistory, onImportData }) {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [showData, setShowData] = useState(false)
  const fileRef = useRef(null)
  const visible = useMemo(() => habits.filter(h => {
    const okF = filter === 'all' ? true : filter === 'counter' ? h.mode === 'counter' : h.kind === filter
    return okF && (h.name + ' ' + (h.category || '')).toLowerCase().includes(search.toLowerCase())
  }), [habits, filter, search])

  const onFile = async (e) => {
    const f = e.target.files?.[0]; if (!f) return
    try { if (!onImportData(JSON.parse(await f.text()))) alert('Fichier invalide : habits/entries manquants.') } catch { alert('Import impossible : JSON illisible.') }
    e.target.value = ''; setShowData(false)
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-2xl font-extrabold">Habitudes</h1>
        <button onClick={() => setShowData(true)} className="whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50">💾 Données &amp; Sauvegarde</button>
        <button onClick={onNewHabit} className="whitespace-nowrap rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow hover:bg-emerald-500">+ Nouvelle</button>
      </div>
      <div className="no-scrollbar -mx-4 mt-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-1">
        {FILTERS.map(f => <button key={f.id} onClick={() => setFilter(f.id)} aria-pressed={filter === f.id} className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-semibold transition ${filter === f.id ? 'bg-slate-900 text-white shadow' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300'}`}>{f.label}</button>)}
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Rechercher…" aria-label="Rechercher une habitude" className="ml-auto w-40 shrink-0 rounded-full bg-white px-4 py-2 text-sm ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
      </div>
      <input ref={fileRef} type="file" accept="application/json" hidden onChange={onFile} />
      {visible.length === 0 && (
        <div className="mt-4 flex flex-col items-center rounded-[1.75rem] bg-white px-6 py-8 text-center shadow-sm ring-1 ring-slate-900/5">
          <span className="text-3xl">◎</span>
          <p className="mt-2 font-semibold">{habits.length === 0 ? 'Aucune habitude pour le moment' : 'Rien dans ce filtre'}</p>
          <p className="mt-1 max-w-xs text-sm text-slate-400">{habits.length === 0 ? 'Créez votre première bonne habitude, un objectif chiffré ou une habitude à limiter.' : 'Essayez un autre filtre ou un mot-clé différent.'}</p>
          {habits.length === 0 && <button onClick={onNewHabit} className="mt-4 whitespace-nowrap rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-emerald-500">+ Créer ma première habitude</button>}
        </div>
      )}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {visible.map(h => <HabitCard key={h.id} habit={h} entries={entries} onQuickAdd={onQuickAdd} onToggleDay={onToggleDay} onEdit={onEdit} onDelete={onDelete} onOpenHistory={onOpenHistory} />)}
      </div>
      <div id="lecture"><BookTracker books={books} {...booksApi} /></div>
      {showData && <DataModal onExport={() => exportJSON(habits, entries)} onImportClick={() => fileRef.current?.click()} onResetAll={filtersProps.onResetAll} onClose={() => setShowData(false)} />}
    </div>
  )
}
