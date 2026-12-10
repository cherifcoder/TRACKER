import { useMemo, useState } from 'react'
import PeriodSummary from '../components/PeriodSummary.jsx'
import { formatDateFr, formatDuration } from '../utils/date.js'

export default function HistoryPage({ habits, entries, books, onDeleteEntry }) {
  const [habitFilter, setHabitFilter] = useState('all')
  const nameOf = (id) => habits.find(h => h.id === id)?.name || 'Habitude supprimée'
  const rows = useMemo(() => entries.filter(e => habitFilter === 'all' || e.habitId === habitFilter).sort((a, b) => b.date.localeCompare(a.date)), [entries, habitFilter])
  const grouped = useMemo(() => rows.reduce((acc, e) => { (acc[e.date] ||= []).push(e); return acc }, {}), [rows])
  const sessions = useMemo(() => books.flatMap(b => (b.sessions || []).map(s => ({ ...s, bookTitle: b.title }))).sort((a, b) => b.date.localeCompare(a.date)), [books])

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Historique</h1>
      <p className="text-sm text-slate-400">Toutes vos saisies, regroupées par jour.</p>

      <PeriodSummary habits={habits.filter(h => h.kind === 'good')} entries={entries} />

      <div className="mt-8 flex items-center gap-2">
        <h2 className="font-extrabold">Journal des saisies</h2>
        <select value={habitFilter} onChange={e => setHabitFilter(e.target.value)} className="ml-auto rounded-full bg-white px-3 py-1.5 text-sm ring-1 ring-slate-200">
          <option value="all">Toutes les habitudes</option>
          {habits.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
      </div>
      {rows.length === 0 && <p className="mt-3 rounded-3xl bg-white p-8 text-center text-sm text-slate-400">Aucune saisie pour ce filtre.</p>}
      <div className="mt-3 space-y-4">
        {Object.entries(grouped).map(([date, list]) => (
          <section key={date} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
            <h3 className="text-sm font-bold capitalize text-slate-500">{formatDateFr(date)}</h3>
            <ul className="mt-2 divide-y">
              {list.map(e => {
                const h = habits.find(x => x.id === e.habitId)
                return <li key={e.id} className="flex items-center gap-2 py-2 text-sm">
                  <span className="font-medium">{nameOf(e.habitId)}</span>
                  <span className="text-slate-500">{h?.mode === 'counter' ? `+${(+e.value).toLocaleString('fr-FR')} ${h.unit || ''}` : h?.mode === 'duration' ? formatDuration(e.durationMin) : e.checked ? `✓ fait${e.durationMin ? ' · ' + formatDuration(e.durationMin) : ''}` : formatDuration(e.durationMin)}</span>
                  <button onClick={() => onDeleteEntry(e.id)} className="ml-auto rounded-lg bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-600">Suppr.</button>
                </li>
              })}
            </ul>
          </section>
        ))}
      </div>

      {sessions.length > 0 && (
        <section className="mt-8">
          <h2 className="font-extrabold">📖 Séances de lecture</h2>
          <div className="mt-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
            <ul className="divide-y text-sm">{sessions.map(s => <li key={s.id} className="flex py-2"><span className="text-slate-400">{formatDateFr(s.date)}</span><span className="ml-3 font-medium">{s.bookTitle}</span><span className="ml-auto text-slate-500">+{s.pages}p{s.durationMin ? ` · ${formatDuration(s.durationMin)}` : ''}</span></li>)}</ul>
          </div>
        </section>
      )}
    </div>
  )
}
