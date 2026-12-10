import { useMemo, useRef, useState } from 'react'
import HabitCard from '../components/HabitCard.jsx'
import BookTracker from '../components/BookTracker.jsx'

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
  const fileRef = useRef(null)
  const visible = useMemo(() => habits.filter(h => {
    const okF = filter === 'all' ? true : filter === 'counter' ? h.mode === 'counter' : h.kind === filter
    return okF && (h.name + ' ' + (h.category || '')).toLowerCase().includes(search.toLowerCase())
  }), [habits, filter, search])

  const onFile = async (e) => {
    const f = e.target.files?.[0]; if (!f) return
    try { if (!onImportData(JSON.parse(await f.text()))) alert('Fichier invalide : habits/entries manquants.') } catch { alert('Import impossible : JSON illisible.') }
    e.target.value = ''
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-extrabold">Habitudes</h1>
        <span className="text-sm text-slate-400">bonnes, mauvaises & lecture</span>
        <button onClick={onNewHabit} className="ml-auto rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow hover:bg-emerald-500">+ Nouvelle</button>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {FILTERS.map(f => <button key={f.id} onClick={() => setFilter(f.id)} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${filter === f.id ? 'bg-slate-900 text-white' : 'bg-white ring-1 ring-slate-200'}`}>{f.label}</button>)}
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher…" className="ml-auto w-44 rounded-full bg-white px-4 py-1.5 text-sm ring-1 ring-slate-200" />
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
        <button onClick={() => exportJSON(habits, entries)} className="rounded-full bg-white px-3 py-1.5 font-medium ring-1 ring-slate-200">⬇ Exporter JSON</button>
        <button onClick={() => fileRef.current?.click()} className="rounded-full bg-white px-3 py-1.5 font-medium ring-1 ring-slate-200">⬆ Importer JSON</button>
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={onFile} />
        <button onClick={filtersProps.onResetAll} className="rounded-full bg-white px-3 py-1.5 font-medium text-rose-600 ring-1 ring-rose-200">↺ Réinitialiser les données</button>
      </div>
      {visible.length === 0 && <p className="mt-4 rounded-3xl bg-white p-8 text-center text-sm text-slate-400">Aucune habitude ici. <button onClick={onNewHabit} className="font-bold text-emerald-600 underline">Créer →</button></p>}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {visible.map(h => <HabitCard key={h.id} habit={h} entries={entries} onQuickAdd={onQuickAdd} onToggleDay={onToggleDay} onEdit={onEdit} onDelete={onDelete} onOpenHistory={onOpenHistory} />)}
      </div>
      <div id="lecture"><BookTracker books={books} {...booksApi} /></div>
    </div>
  )
}
