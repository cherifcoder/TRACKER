import { useState, useEffect, useCallback } from 'react'
import { todayStr } from '../utils/date.js'
import { fetchBookQuoteWithFallback, fetchBookQuoteOnline, randomLocalBookQuote } from '../utils/inspirationApi.js'
import { translateEnToFr } from '../utils/translate.js'

const KEY = 'tracker-daily-book-quote-v2'
const enrichFr = async (item) => {
  if (!item || item.translationFr) return item
  const fr = await translateEnToFr(item.quote).catch(() => null)
  return fr ? { ...item, translationFr: fr } : item
}
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }
const write = (v) => localStorage.setItem(KEY, JSON.stringify(v))

// Citation de livre du jour : 1 récupération/jour (date YYYY-MM-DD vérifiée),
// en ligne (recite.onrender.com, timeout AbortController) sinon repli local bookQuotes.json.
// Le favori est géré par useFavorites (clé favorite_book_quotes, offline).
export function useDailyBookQuote() {
  const [quote, setQuote] = useState(() => { const c = read(); return c?.date === todayStr() ? c.item : null })
  const [loading, setLoading] = useState(!quote)

  const refresh = useCallback(async () => {
    setLoading(true)
    let item
    if (typeof navigator !== 'undefined' && !navigator.onLine) item = randomLocalBookQuote()
    else { try { item = await fetchBookQuoteOnline() } catch { item = randomLocalBookQuote() } }
    item = await enrichFr(item)
    write({ date: todayStr(), item }); setQuote(item); setLoading(false)
    return item
  }, [])

  useEffect(() => {
    let alive = true
    ;(async () => {
      const cached = read()
      if (cached?.date === todayStr() && cached.item) { if (alive) { setQuote(cached.item); setLoading(false) } return }
      const item = await enrichFr(await fetchBookQuoteWithFallback(todayStr()))
      if (!alive) return
      write({ date: todayStr(), item }); setQuote(item); setLoading(false)
    })()
    return () => { alive = false }
  }, [])

  return { quote, loading, refresh }
}
