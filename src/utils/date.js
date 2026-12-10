export const toStr = (d) => {
  const x = d instanceof Date ? d : new Date(d)
  const y = x.getFullYear(), m = String(x.getMonth() + 1).padStart(2, '0'), day = String(x.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
export const todayStr = () => toStr(new Date())
export const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (s, n) => { const d = typeof s === 'string' ? parseDate(s) : new Date(s); d.setDate(d.getDate() + n); return toStr(d) }
export const diffDays = (a, b) => Math.round((parseDate(a) - parseDate(b)) / 86400000)

export function periodRange(period, ref = todayStr()) {
  const d = parseDate(ref)
  if (period === 'day') return { start: ref, end: ref }
  if (period === 'week') {
    const dow = (d.getDay() + 6) % 7 // lundi = 0
    const start = addDays(ref, -dow)
    return { start, end: addDays(start, 6) }
  }
  const start = toStr(new Date(d.getFullYear(), d.getMonth(), 1))
  const end = toStr(new Date(d.getFullYear(), d.getMonth() + 1, 0))
  return { start, end }
}
export const inRange = (date, r) => date >= r.start && date <= r.end
export const PERIOD_LABEL = { day: 'par jour', week: 'par semaine', month: 'par mois' }
export const PERIOD_FR = { day: 'Jour', week: 'Semaine', month: 'Mois' }
export function formatDateFr(s) {
  return parseDate(s).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
}
export function periodLabel(period, ref = todayStr()) {
  const r = periodRange(period, ref)
  if (period === 'day') return parseDate(ref).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  if (period === 'week') return `Semaine du ${formatDateFr(r.start)} → ${formatDateFr(r.end)}`
  return parseDate(ref).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
}
export function daysLeftInPeriod(period, ref = todayStr()) {
  return Math.max(0, diffDays(periodRange(period, ref).end, ref)) // 0 = dernier jour
}
export function formatDuration(min) {
  min = Math.round(Number(min) || 0)
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60), m = min % 60
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`
}
export function parseDurationInput(v) {
  // accepte "90", "1h15", "1h", "1:15", "1.5"
  if (v == null || v === '') return 0
  const s = String(v).trim().toLowerCase().replace(',', '.')
  let m = s.match(/^(\d+(?:\.\d+)?)h(\d{1,2})?$/)
  if (m) return Math.round(parseFloat(m[1]) * 60 + (m[2] ? +m[2] : 0))
  m = s.match(/^(\d+):(\d{2})$/)
  if (m) return +m[1] * 60 + +m[2]
  const n = parseFloat(s)
  return isNaN(n) ? 0 : Math.round(n < 10 && s.includes('.') ? n * 60 : n)
}
