import { useState, useEffect, useCallback } from 'react'
import { todayStr } from '../utils/date.js'

export const FAVORITES_KEY = 'tracker-favorites-v2'
export const BOOK_FAVORITES_KEY = 'favorite_book_quotes' // clé historique (citations de livres)

const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36) }
export function favoriteKey(item) {
  if (item.type === 'quran') return `quran-${hash(item.reference + item.arabic)}`
  if (item.type === 'hadith') return `hadith-${hash(item.text)}`
  return item.id && !String(item.id).startsWith('online-') ? `book-${item.id}` : `book-${hash(item.quote)}`
}

function readAll() {
  try { return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [] } catch { return [] }
}
function writeAll(list) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(list))
  // Miroir dédié aux citations de livres (offline), comme demandé : favorite_book_quotes
  localStorage.setItem(BOOK_FAVORITES_KEY, JSON.stringify(list.filter(f => f.type === 'book')))
  window.dispatchEvent(new Event('tracker-favorites-changed'))
}

export function useFavorites() {
  const [favorites, setFavorites] = useState(readAll)
  useEffect(() => {
    const sync = () => setFavorites(readAll())
    window.addEventListener('tracker-favorites-changed', sync)
    window.addEventListener('storage', sync)
    return () => { window.removeEventListener('tracker-favorites-changed', sync); window.removeEventListener('storage', sync) }
  }, [])

  const isFavorite = useCallback((item) => favorites.some(f => f.key === favoriteKey(item)), [favorites])
  const toggleFavorite = useCallback((item) => {
    const key = favoriteKey(item)
    const list = readAll()
    const exists = list.some(f => f.key === key)
    const next = exists ? list.filter(f => f.key !== key) : [{ key, addedAt: todayStr(), ...item }, ...list]
    writeAll(next)
    return !exists
  }, [])
  const removeFavorite = useCallback((key) => writeAll(readAll().filter(f => f.key !== key)), [])

  return { favorites, isFavorite, toggleFavorite, removeFavorite }
}
