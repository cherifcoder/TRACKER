import { useState, useEffect, useCallback } from 'react'
import { uid } from '../utils/storage.js'
import { todayStr } from '../utils/date.js'

const KEY = 'tracker-books-v2' // v2 : bibliothèque vide à l'installation
const load = () => {
  try {
    const r = localStorage.getItem(KEY); if (!r) return []
    // Migration : les anciens livres n'ont pas de startDate -> 1ère séance, sinon aujourd'hui.
    return JSON.parse(r).map(b => ({
      ...b,
      startDate: b.startDate || [...(b.sessions || [])].map(s => s.date).filter(Boolean).sort()[0] || todayStr(),
    }))
  } catch { return [] }
}

export function useBooks() {
  const [books, setBooks] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(books)) } catch {} }, [books])

  const addBook = useCallback((data) => {
    const b = { id: uid(), title: data.title.trim(), author: data.author || '', totalPages: +data.totalPages || 0, startDate: data.startDate || todayStr(), deadline: data.deadline || null, note: data.note || '', sessions: [] }
    setBooks(bs => [b, ...bs]); return b
  }, [])
  const updateBook = useCallback((id, data) => setBooks(bs => bs.map(b => b.id === id ? { ...b, ...data, totalPages: +data.totalPages || 0, deadline: data.deadline || null } : b)), [])
  const deleteBook = useCallback((id) => setBooks(bs => bs.filter(b => b.id !== id)), [])
  const addSession = useCallback((bookId, s) => {
    const session = { id: uid(), date: s.date || todayStr(), pages: +s.pages || 0, durationMin: +s.durationMin || 0, currentPage: s.currentPage === '' || s.currentPage == null ? null : +s.currentPage }
    setBooks(bs => bs.map(b => b.id === bookId ? { ...b, sessions: [...(b.sessions || []), session] } : b))
  }, [])
  const deleteSession = useCallback((bookId, sessionId) => setBooks(bs => bs.map(b => b.id === bookId ? { ...b, sessions: b.sessions.filter(x => x.id !== sessionId) } : b)), [])

  return { books, addBook, updateBook, deleteBook, addSession, deleteSession }
}
export const BOOKS_KEY = KEY
