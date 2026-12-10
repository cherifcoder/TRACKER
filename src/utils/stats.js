import { periodRange, inRange, todayStr, addDays, formatDuration } from './date.js'

export const MODE_LABEL = { counter: 'Compteur chiffré', check_duration: 'Fréquence + durée', duration: 'Durée' }

export function habitEntries(entries, habitId) { return entries.filter(e => e.habitId === habitId) }

export function computeProgress(habit, entries, ref = todayStr()) {
  const range = periodRange(habit.period, ref)
  const list = habitEntries(entries, habit.id).filter(e => inRange(e.date, range))
  let total = 0, totalDuration = 0, count = 0
  if (habit.mode === 'counter') { total = list.reduce((s, e) => s + (+e.value || 0), 0); count = list.length }
  else if (habit.mode === 'duration') { totalDuration = list.reduce((s, e) => s + (+e.durationMin || 0), 0); total = totalDuration; count = list.length }
  else { // check_duration : 1 par jour coché (une entrée cochée / jour)
    const days = new Set(list.filter(e => e.checked).map(e => e.date))
    count = days.size; total = count
    totalDuration = list.reduce((s, e) => s + (+e.durationMin || 0), 0)
  }
  const target = +habit.target || 0
  const pct = target > 0 ? Math.min(100, Math.round((total / target) * 100)) : 0
  const isBad = habit.kind === 'bad'
  const reached = target > 0 && (isBad ? total <= target && totalDuration >= 0 && total <= target : total >= target)
  // Pour mauvaise habitude : "réussi" = rester sous la limite. "dépassée" si total > limite.
  const exceeded = isBad && target > 0 && total > target
  const status = habit.mode && isBad
    ? (exceeded ? 'exceeded' : (total > 0 && total >= target * 0.8 ? 'warn' : 'ok'))
    : (total >= target && target > 0 ? 'reached' : 'in_progress')
  return { range, entries: list.sort((a, b) => b.date.localeCompare(a.date)), total, totalDuration, count, target, pct, status, remaining: Math.max(0, target - total), over: Math.max(0, total - target) }
}

export function formatTotal(habit, p) {
  if (habit.mode === 'duration') return `${formatDuration(p.total)} / ${formatDuration(p.target)}`
  if (habit.mode === 'check_duration') return `${p.total} / ${p.target} ${habit.unit || 'fois'}${p.totalDuration ? ` · ${formatDuration(p.totalDuration)}` : ''}`
  return `${p.total.toLocaleString('fr-FR')} / ${p.target.toLocaleString('fr-FR')} ${habit.unit || ''}`
}

export function computeStreak(habit, entries) {
  const days = new Set(habitEntries(entries, habit.id).filter(e => e.checked || +e.value > 0 || +e.durationMin > 0).map(e => e.date))
  let streak = 0, cursor = todayStr()
  if (!days.has(cursor)) cursor = addDays(cursor, -1) // aujourd'hui pas encore saisi : on part d'hier
  while (days.has(cursor)) { streak++; cursor = addDays(cursor, -1) }
  return streak
}
