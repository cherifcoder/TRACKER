import { useState, useEffect, useCallback } from 'react'
import { uid } from '../utils/storage.js'
import { todayStr, addDays } from '../utils/date.js'

const KEY = 'tracker-books-v1'
function seed() {
  return [
    { id: 'book-atomic', title: 'Atomic Habits', author: 'James Clear', totalPages: 320, deadline: addDays(todayStr(), 14), note: '', sessions: [
      { id: uid(), date: addDays(todayStr(), -2), pages: 20, durationMin: 30, currentPage: 20 },
      { id: uid(), date: addDays(todayStr(), -1), pages: 15, durationMin: 25, currentPage: 35 },
    ] },
    { id: 'book-alchimiste', title: "L'Alchimiste", author: 'Paulo Coelho', totalPages: 208, deadline: null, note: 'Sans date limite : lecture libre', sessions: [
      { id: uid(), date: addDays(todayStr(), -3), pages: 12, durationMin: 20, currentPage: 12 },
    ] },
  ]
}
const load = () => { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r) } catch {} return seed() }

export function useBooks() {
  const [books, setBooks] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(books)) } catch {} }, [books])

  const addBook = useCallback((data) => {
    const b = { id: uid(), title: data.title.trim(), author: data.author || '', totalPages: +data.totalPages || 0, deadline: data.deadline || null, note: data.note || '', sessions: [] }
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
