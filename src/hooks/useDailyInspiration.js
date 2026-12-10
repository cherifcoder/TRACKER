import { useState, useEffect, useCallback } from 'react'
import { todayStr } from '../utils/date.js'
import { fetchQuranOnline, fetchHadithOnline, localQuran, localHadith } from '../utils/inspirationApi.js'
import localInspiration from '../data/localInspiration.json'
import { translateEnToFr } from '../utils/translate.js'

const KEY = 'tracker-daily-inspiration-v2'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }
const write = (v) => localStorage.setItem(KEY, JSON.stringify(v))
const rand = (list) => ({ ...list[Math.floor(Math.random() * list.length)] })

async function loadOne(kind, dateStr, manual) {
  const onlineFn = kind === 'quran' ? fetchQuranOnline : fetchHadithOnline
  const localFn = kind === 'quran' ? localQuran : localHadith
  const list = localInspiration[kind]
  let item
  if (typeof navigator !== 'undefined' && !navigator.onLine) item = manual ? { type: kind, ...rand(list), origin: 'local' } : localFn(dateStr)
  else { try { item = await onlineFn() } catch { item = manual ? { type: kind, ...rand(list), origin: 'local' } : localFn(dateStr) } }
  // Hadith en anglais (API) -> traduction française affichée à côté de l'original.
  if (kind === 'hadith' && item?.text && !item.translationFr) {
    const fr = await translateEnToFr(item.text).catch(() => null)
    if (fr) item = { ...item, translationFr: fr }
  }
  return item
}

// Verset du Coran + Hadith du jour : vérification de la date à chaque ouverture,
// récupération en ligne si nouveau jour / première ouverture, sinon cache localStorage.
// Fonctionne 100 % hors ligne grâce aux replis locaux.
export function useDailyInspiration() {
  const [data, setData] = useState(() => { const c = read(); return c?.date === todayStr() ? c : { quran: null, hadith: null } })
  const [loading, setLoading] = useState(!data.quran || !data.hadith)

  const refresh = useCallback(async () => {
    setLoading(true)
    const [quran, hadith] = await Promise.all([loadOne('quran', todayStr(), true), loadOne('hadith', todayStr(), true)])
    write({ date: todayStr(), quran, hadith }); setData({ date: todayStr(), quran, hadith }); setLoading(false)
  }, [])

  useEffect(() => {
    let alive = true
    ;(async () => {
      const cached = read()
      if (cached?.date === todayStr() && cached.quran && cached.hadith) { if (alive) { setData(cached); setLoading(false) } return }
      const [quran, hadith] = await Promise.all([loadOne('quran', todayStr(), false), loadOne('hadith', todayStr(), false)])
      if (!alive) return
      write({ date: todayStr(), quran, hadith }); setData({ date: todayStr(), quran, hadith }); setLoading(false)
    })()
    return () => { alive = false }
  }, [])

  return { quran: data.quran, hadith: data.hadith, loading, refresh }
}
