export const STORAGE_KEY = 'habit-tracker-v3' // v3 : données à zéro à l'installation / mise à jour
export function loadState() {
  try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) return JSON.parse(raw) } catch {}
  return null
}
export function saveState(state) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch {} }
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
