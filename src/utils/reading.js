import { todayStr, diffDays, formatDuration } from './date.js'

export function computeBookProgress(book, ref = todayStr()) {
  const sessions = book.sessions || []
  const pagesRead = sessions.reduce((s, x) => s + (+x.pages || 0), 0)
  const totalPages = +book.totalPages || 0
  const remaining = Math.max(0, totalPages - pagesRead)
  const pct = totalPages > 0 ? Math.min(100, Math.round((pagesRead / totalPages) * 100)) : 0
  const totalMinutes = sessions.reduce((s, x) => s + (+x.durationMin || 0), 0)
  const lastSession = [...sessions].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))[0] || null
  const currentPage = lastSession?.currentPage != null && lastSession.currentPage !== '' ? +lastSession.currentPage : pagesRead

  let daysLeft = null, pacePerDay = null, status
  if (remaining === 0 && totalPages > 0) status = 'finished'
  else if (!book.deadline) status = 'free' // aucun délai : valide, suivi au rythme de l'utilisateur
  else {
    daysLeft = diffDays(book.deadline, ref)
    if (daysLeft < 0) status = 'late'
    else status = 'on_track'
    pacePerDay = remaining > 0 ? Math.ceil(remaining / Math.max(1, daysLeft)) : 0 // arrondi propre (ceil)
  }
  return { pagesRead, totalPages, remaining, pct, totalMinutes, currentPage, daysLeft, pacePerDay, status, sessionsCount: sessions.length }
}
export const BOOK_STATUS = {
  finished: { label: '🎉 Terminé', cls: 'bg-emerald-100 text-emerald-700' },
  on_track: { label: 'En cours', cls: 'bg-indigo-100 text-indigo-700' },
  late: { label: '⏰ Délai dépassé', cls: 'bg-rose-100 text-rose-700' },
  free: { label: 'À votre rythme', cls: 'bg-amber-100 text-amber-700' },
}
export { formatDuration }
