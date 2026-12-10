import { useMemo, useRef, useState } from 'react'
import { useHabits } from './hooks/useHabits.js'
import HabitCard from './components/HabitCard.jsx'
import HabitForm from './components/HabitForm.jsx'
import EntryPanel from './components/EntryPanel.jsx'
import PeriodSummary from './components/PeriodSummary.jsx'
import { computeProgress } from './utils/stats.js'
import { periodRange, inRange, todayStr, formatDateFr } from './utils/date.js'

const FILTERS = [
  { id: 'all', label: 'Toutes' }, { id: 'good', label: '🟢 Bonnes habitudes' },
  { id: 'bad', label: '🔴 Mauvaises habitudes' }, { id: 'counter', label: '🔢 Objectifs chiffrés' },
]
const exportJSON = (habits, entries) => {
  const blob = new Blob([JSON.stringify({ habits, entries }, null, 2)], { type: 'application/json' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'habit-tracker-export.json'; a.click(); URL.revokeObjectURL(a.href)
}

export default function App() {
  const { habits, entries, addHabit, updateHabit, deleteHabit, addEntry, deleteEntry, toggleDay, resetDemo, importData } = useHabits()
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [historyHabit, setHistoryHabit] = useState(null)
  const fileRef = useRef(null)

  const visible = useMemo(() => habits.filter(h => {
    const okFilter = filter === 'all' ? true : filter === 'counter' ? h.mode === 'counter' : h.kind === filter
    const okSearch = h.name.toLowerCase().includes(search.toLowerCase()) || (h.category || '').toLowerCase().includes(search.toLowerCase())
    return okFilter && okSearch
  }), [habits, filter, search])

  const stats = useMemo(() => {
    const today = todayStr()
    const inToday = habits.filter(h => computeProgress(h, entries, today).total > 0).length
    const reached = habits.filter(h => { const p = computeProgress(h, entries); return h.kind === 'good' && p.status === 'reached' }).length
    const goodCount = habits.filter(h => h.kind === 'good').length
    const entriesToday = entries.filter(e => e.date === today).length
    const weekEntries = entries.filter(e => inRange(e.date, periodRange('week', today))).length
    return { totalHabits: habits.length, inToday, reached, goodCount, entriesToday, weekEntries }
  }, [habits, entries])

  const onImportFile = async (e) => {
    const file = e.target.files?.[0]; if (!file) return
    try { const data = JSON.parse(await file.text()); if (!importData(data)) alert('Fichier invalide : habits/entries manquants.') }
    catch { alert('Import impossible : JSON illisible.') }
    e.target.value = ''
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-slate-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-5">
          <div className="mr-auto">
            <h1 className="text-2xl font-extrabold">🎯 Habit & Goal Tracker</h1>
            <p className="text-sm text-slate-300">{formatDateFr(todayStr())} — cumuls jour / semaine / mois, sauvegardés automatiquement (localStorage).</p>
          </div>
          <button onClick={() => { setEditing(null); setShowForm(true) }} className="rounded-xl bg-emerald-500 px-4 py-2.5 font-bold hover:bg-emerald-400">+ Nouvelle habitude</button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ['Habitudes suivies', stats.totalHabits],
            ['Objectifs atteints (période en cours)', `${stats.reached} / ${stats.goodCount}`],
            ['Saisies aujourd’hui', stats.entriesToday],
            ['Saisies cette semaine', stats.weekEntries],
          ].map(([label, v]) => <div key={label} className="rounded-3xl bg-white p-4 shadow-sm"><p className="text-2xl font-extrabold">{v}</p><p className="text-xs text-slate-500">{label}</p></div>)}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {FILTERS.map(f => <button key={f.id} onClick={() => setFilter(f.id)} className={`rounded-full px-4 py-2 text-sm font-semibold ${filter === f.id ? 'bg-slate-900 text-white' : 'bg-white border'}`}>{f.label}</button>)}
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher…" className="ml-auto w-52 rounded-full border bg-white px-4 py-2 text-sm" />
        </div>

        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <button onClick={() => exportJSON(habits, entries)} className="rounded-xl bg-white border px-3 py-2">⬇ Exporter JSON</button>
          <button onClick={() => fileRef.current?.click()} className="rounded-xl bg-white border px-3 py-2">⬆ Importer JSON</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={onImportFile} />
          <button onClick={() => { if (confirm('Réinitialiser les données de démo ? Vos saisies actuelles seront remplacées.')) resetDemo() }} className="rounded-xl bg-white border px-3 py-2 text-rose-600">↺ Réinitialiser la démo</button>
          <span className="self-center text-xs text-slate-400">Astuce : cliquez « 📒 Journal » sur une carte pour ajouter une saisie datée (+100 lundi, +200 mardi…) ou voir le détail du cumul.</span>
        </div>

        {visible.length === 0 && <div className="mt-6 rounded-3xl bg-white p-10 text-center text-slate-500">Aucune habitude {search ? `pour « ${search} »` : 'avec ce filtre'}. <button className="font-semibold text-emerald-600 underline" onClick={() => { setEditing(null); setShowForm(true) }}>Créer la première →</button></div>}

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {visible.map(h => <HabitCard key={h.id} habit={h} entries={entries} onQuickAdd={addEntry} onToggleDay={toggleDay}
            onEdit={(hab) => { setEditing(hab); setShowForm(true) }} onDelete={deleteHabit} onOpenHistory={setHistoryHabit} />)}
        </div>

        <PeriodSummary habits={visible} entries={entries} />
        <p className="py-6 text-center text-xs text-slate-400">Données locales uniquement (localStorage). Exportez régulièrement en JSON pour sauvegarder.</p>
      </main>

      {showForm && <HabitForm initial={editing} onClose={() => setShowForm(false)} onSubmit={(data) => { editing ? updateHabit(editing.id, data) : addHabit(data); setShowForm(false) }} />}
      {historyHabit && <EntryPanel habit={habits.find(h => h.id === historyHabit.id) || historyHabit} entries={entries} onAdd={addEntry} onDelete={deleteEntry} onClose={() => setHistoryHabit(null)} />}
    </div>
  )
}
