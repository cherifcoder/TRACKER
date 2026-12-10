import { useState } from 'react'
import { computeProgress, formatTotal, computeStreak, MODE_LABEL } from '../utils/stats.js'
import { PERIOD_LABEL, todayStr, formatDuration, parseDurationInput, daysLeftInPeriod, periodLabel } from '../utils/date.js'

function statusBadge(habit, p) {
  if (habit.kind === 'bad') {
    if (p.status === 'exceeded') return <span className="rounded-full bg-rose-100 text-rose-700 px-2.5 py-0.5 text-xs font-semibold">⚠ Limite dépassée (+{habit.mode === 'duration' ? formatDuration(p.over) : p.over})</span>
    if (p.status === 'warn') return <span className="rounded-full bg-amber-100 text-amber-700 px-2.5 py-0.5 text-xs font-semibold">Proche de la limite</span>
    return <span className="rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-0.5 text-xs font-semibold">Sous la limite ✓</span>
  }
  if (p.status === 'reached') return <span className="rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-0.5 text-xs font-semibold">🎉 Objectif atteint</span>
  return <span className="rounded-full bg-indigo-100 text-indigo-700 px-2.5 py-0.5 text-xs font-semibold">En cours · reste {habit.mode === 'duration' ? formatDuration(p.remaining) : p.remaining.toLocaleString('fr-FR')} {habit.unit || ''}</span>
}

export default function HabitCard({ habit, entries, onQuickAdd, onToggleDay, onEdit, onDelete, onOpenHistory }) {
  const p = computeProgress(habit, entries)
  const streak = computeStreak(habit, entries)
  const today = todayStr()
  const [custom, setCustom] = useState('')
  const [dur, setDur] = useState('')
  const checkedToday = entries.some(e => e.habitId === habit.id && e.date === today && e.checked)
  const barColor = habit.kind === 'bad' ? (p.status === 'exceeded' ? 'bg-rose-500' : p.status === 'warn' ? 'bg-amber-400' : 'bg-emerald-500')
    : (p.status === 'reached' ? 'bg-emerald-500' : 'bg-indigo-500')

  const submitCustom = () => {
    if (habit.mode === 'counter') { const v = parseFloat(custom); if (v > 0) onQuickAdd(habit.id, { value: v, date: today }) }
    else if (habit.mode === 'duration') { const v = parseDurationInput(custom); if (v > 0) onQuickAdd(habit.id, { durationMin: v, date: today }) }
    else { const v = parseDurationInput(custom); onQuickAdd(habit.id, { checked: true, durationMin: v, date: today }) }
    setCustom('')
  }

  return (
    <article className="rounded-3xl border bg-white p-5 shadow-sm flex flex-col">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${habit.kind === 'bad' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>{habit.kind === 'bad' ? 'Mauvaise habitude' : 'Bonne habitude'}</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{habit.category}</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">{MODE_LABEL[habit.mode]} · {PERIOD_LABEL[habit.period]}</span>
            {streak >= 2 && <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-semibold text-orange-700">🔥 Série {streak}j</span>}
          </div>
          <h3 className="mt-2 text-lg font-bold leading-tight">{habit.name}</h3>
          <p className="text-xs text-slate-400">{periodLabel(habit.period)} · {daysLeftInPeriod(habit.period) === 0 ? 'dernier jour de la période' : `${daysLeftInPeriod(habit.period)}j restant(s)`}</p>
        </div>
        <div className="text-right shrink-0">{statusBadge(habit, p)}</div>
      </div>

      <div className="mt-4">
        <div className="flex justify-between text-sm"><span className="font-semibold">{formatTotal(habit, p)}</span><span className="text-slate-500">{p.pct}%</span></div>
        <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${p.pct}%` }} /></div>
        <p className="mt-1 text-xs text-slate-500">{p.count} saisie(s) cette période{habit.mode === 'check_duration' && p.totalDuration ? ` · total ${formatDuration(p.totalDuration)}` : ''}{p.over > 0 && habit.kind === 'good' ? ` · dépassement +${p.over.toLocaleString('fr-FR')}` : ''}</p>
      </div>

      <div className="mt-4 flex-1">
        {habit.mode === 'counter' && (
          <div className="flex flex-wrap gap-1.5">
            {[10, 50, 100, 200].map(v => <button key={v} onClick={() => onQuickAdd(habit.id, { value: v, date: today })} className="rounded-xl bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100">+{v}</button>)}
          </div>)}
        {habit.mode === 'duration' && (
          <div className="flex flex-wrap gap-1.5">
            {[10, 15, 30, 60].map(v => <button key={v} onClick={() => onQuickAdd(habit.id, { durationMin: v, date: today })} className="rounded-xl bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100">+{formatDuration(v)}</button>)}
          </div>)}
        {habit.mode === 'check_duration' && (
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => onToggleDay(habit, today)} className={`rounded-xl px-3 py-2 text-sm font-semibold ${checkedToday ? 'bg-emerald-600 text-white' : 'border bg-white'}`}>{checkedToday ? '✓ Fait aujourd’hui' : 'Cocher aujourd’hui'}</button>
            <input value={dur} onChange={e => setDur(e.target.value)} placeholder="Durée 1h15" className="w-24 rounded-xl border px-2.5 py-2 text-sm" />
            <button onClick={() => { const v = parseDurationInput(dur); onQuickAdd(habit.id, { checked: true, durationMin: v, date: today }); setDur('') }} className="rounded-xl bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700">+ Durée</button>
          </div>)}
        <div className="mt-2 flex gap-1.5">
          <input value={custom} onChange={e => setCustom(e.target.value)} onKeyDown={e => e.key === 'Enter' && submitCustom()}
            placeholder={habit.mode === 'counter' ? 'Quantité manuelle (+100…)' : habit.mode === 'duration' ? 'Durée manuelle (1h, 45…)' : 'Durée manuelle'}
            className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-sm" />
          <button onClick={submitCustom} className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white">Ajouter</button>
        </div>
      </div>

      <div className="mt-4 flex gap-1.5 border-t pt-3 text-sm">
        <button onClick={() => onOpenHistory(habit)} className="rounded-lg bg-slate-100 px-3 py-1.5 font-medium hover:bg-slate-200">📒 Journal / historique</button>
        <button onClick={() => onEdit(habit)} className="rounded-lg px-3 py-1.5 hover:bg-slate-100">Modifier</button>
        <button onClick={() => { if (confirm(`Supprimer « ${habit.name} » et toutes ses saisies ?`)) onDelete(habit.id) }} className="ml-auto rounded-lg px-3 py-1.5 text-rose-600 hover:bg-rose-50">Supprimer</button>
      </div>
    </article>
  )
}
