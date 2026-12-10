import { useState } from 'react'
import { computeProgress, formatTotal } from '../utils/stats.js'
import { todayStr, formatDateFr, formatDuration, parseDurationInput, PERIOD_FR } from '../utils/date.js'

export default function EntryPanel({ habit, entries, onAdd, onDelete, onClose }) {
  const p = computeProgress(habit, entries)
  const [date, setDate] = useState(todayStr())
  const [value, setValue] = useState('')
  const [duration, setDuration] = useState('')
  const [checked, setChecked] = useState(true)

  const submit = (e) => {
    e.preventDefault()
    const entry = {
      date,
      value: habit.mode === 'counter' ? parseFloat(String(value).replace(',', '.')) || 0 : 0,
      durationMin: habit.mode === 'counter' ? 0 : parseDurationInput(duration),
      checked: habit.mode === 'check_duration' ? checked : false,
    }
    if (habit.mode === 'counter' && !entry.value) return
    if (habit.mode === 'duration' && !entry.durationMin) return
    onAdd(habit.id, entry); setValue(''); setDuration('')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 sm:p-4" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} className="w-full max-w-xl rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div><h2 className="text-xl font-bold">{habit.name}</h2><p className="text-sm text-slate-500">Bilan {PERIOD_FR[habit.period]} : <b>{formatTotal(habit, p)}</b> ({p.pct}%)</p></div>
          <button onClick={onClose} className="rounded-full bg-slate-100 px-3 py-1">✕</button>
        </div>
        <div className="mt-2 h-2.5 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-indigo-500" style={{ width: `${p.pct}%` }} /></div>

        <form onSubmit={submit} className="mt-5 rounded-2xl bg-slate-50 p-4">
          <p className="font-semibold text-sm">➕ Ajouter une saisie</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="text-sm">Date<input type="date" required value={date} onChange={e => setDate(e.target.value)} className="mt-1 w-full rounded-xl border bg-white px-3 py-2" /></label>
            {habit.mode === 'counter'
              ? <label className="text-sm">Quantité<input type="number" step="any" required value={value} onChange={e => setValue(e.target.value)} placeholder="100" className="mt-1 w-full rounded-xl border bg-white px-3 py-2" /></label>
              : <label className="text-sm">Durée (min ou 1h15)<input value={duration} onChange={e => setDuration(e.target.value)} placeholder="75 ou 1h15" className="mt-1 w-full rounded-xl border bg-white px-3 py-2" /></label>}
          </div>
          {habit.mode === 'check_duration' && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} className="h-4 w-4" /> Jour effectué (coché)</label>}
          <button className="mt-3 w-full rounded-xl bg-slate-900 py-2.5 font-semibold text-white">Ajouter au cumul</button>
          <p className="mt-1 text-xs text-slate-400">La saisie est comptée dans la période de sa date (jour / semaine / mois).</p>
        </form>

        <h3 className="mt-6 font-semibold">Détail des contributions ({p.entries.length})</h3>
        {p.entries.length === 0 && <p className="mt-2 text-sm text-slate-400">Aucune saisie sur cette période.</p>}
        <ul className="mt-2 divide-y">
          {p.entries.map(en => (
            <li key={en.id} className="flex items-center justify-between py-2.5 text-sm">
              <span>{formatDateFr(en.date)}{en.checked && <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-semibold text-emerald-700">✓ fait</span>}</span>
              <span className="flex items-center gap-2">
                <b>{habit.mode === 'counter' ? `+${(+en.value).toLocaleString('fr-FR')} ${habit.unit || ''}` : habit.mode === 'duration' ? formatDuration(en.durationMin) : formatDuration(en.durationMin) || '—'}</b>
                <button onClick={() => onDelete(en.id)} className="rounded-lg bg-rose-50 px-2 py-1 text-rose-600 hover:bg-rose-100">Suppr.</button>
              </span>
            </li>))}
        </ul>
      </div>
    </div>
  )
}
