import { useState } from 'react'
import { useHabits } from './hooks/useHabits.js'
import { useBooks } from './hooks/useBooks.js'
import { useFavorites } from './hooks/useFavorites.js'
import { useDailyInspiration } from './hooks/useDailyInspiration.js'
import { useDailyBookQuote } from './hooks/useDailyBookQuote.js'
import HabitForm from './components/HabitForm.jsx'
import EntryPanel from './components/EntryPanel.jsx'
import BottomNav from './components/BottomNav.jsx'
import PinGate, { isUnlockedSession } from './components/PinGate.jsx'
import Logo from './components/Logo.jsx'
import Dashboard from './views/Dashboard.jsx'
import HabitsPage from './views/HabitsPage.jsx'
import HistoryPage from './views/HistoryPage.jsx'
import SuccessPage from './views/SuccessPage.jsx'

const RESET_KEYS = [
  'habit-tracker-v1', 'habit-tracker-v2', 'habit-tracker-v3',
  'tracker-books-v1', 'tracker-books-v2',
  'tracker-favorites-v1', 'tracker-favorites-v2', 'favorite_book_quotes',
  'tracker-daily-inspiration-v1', 'tracker-daily-inspiration-v2',
  'tracker-daily-book-quote-v1', 'tracker-daily-book-quote-v2',
]

export default function App() {
  const habitsApi = useHabits()
  const booksApi = useBooks()
  const favoritesApi = useFavorites()
  const inspiration = useDailyInspiration()
  const bookQuote = useDailyBookQuote()
  const [page, setPage] = useState('home')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [historyHabit, setHistoryHabit] = useState(null)
  const [unlocked, setUnlocked] = useState(isUnlockedSession)

  const openNew = () => { setEditing(null); setShowForm(true) }
  const resetAll = () => {
    if (!confirm('Réinitialiser TOUTES les données (habitudes, livres, favoris, inspiration) et repartir sur les données de démonstration ?')) return
    RESET_KEYS.forEach(k => localStorage.removeItem(k))
    location.reload()
  }

  const inspirationProps = {
    quran: inspiration.quran,
    hadith: inspiration.hadith,
    bookQuote: bookQuote.quote,
    loading: inspiration.loading || bookQuote.loading,
    onRefreshInspiration: inspiration.refresh,
    onRefreshBook: bookQuote.refresh,
    isFavorite: favoritesApi.isFavorite,
    toggleFavorite: favoritesApi.toggleFavorite,
  }
  const habitActions = {
    onQuickAdd: habitsApi.addEntry, onToggleDay: habitsApi.toggleDay,
    onEdit: (h) => { setEditing(h); setShowForm(true) }, onDelete: habitsApi.deleteHabit, onOpenHistory: setHistoryHabit,
  }

  if (!unlocked) return <PinGate onUnlock={() => setUnlocked(true)} />

  return (
    <div className="min-h-screen text-slate-900">
      <header className="mx-auto flex max-w-6xl items-center gap-3 px-4 pt-5">
        <Logo size={44} />
        <div className="mr-auto leading-tight">
          <p className="font-extrabold tracking-tight">TRACKER</p>
          <p className="text-[11px] text-slate-400">Habit & Goal Tracker</p>
        </div>
        <button onClick={resetAll} title="Réinitialiser les données" className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 ring-1 ring-rose-200">↺ Réinitialiser</button>
      </header>

      <main key={page} className="page-enter mx-auto max-w-6xl px-4 pb-32 pt-5">
        {page === 'home' && <Dashboard habits={habitsApi.habits} entries={habitsApi.entries} onNewHabit={openNew} inspiration={inspirationProps} {...habitActions} />}
        {page === 'habits' && <HabitsPage habits={habitsApi.habits} entries={habitsApi.entries} books={booksApi.books}
          booksApi={{ addBook: booksApi.addBook, updateBook: booksApi.updateBook, deleteBook: booksApi.deleteBook, addSession: booksApi.addSession, deleteSession: booksApi.deleteSession }}
          filtersProps={{ onResetAll: resetAll }} onNewHabit={openNew} onImportData={(d) => habitsApi.importData(d)} {...habitActions} />}
        {page === 'history' && <HistoryPage habits={habitsApi.habits} entries={habitsApi.entries} books={booksApi.books} onDeleteEntry={habitsApi.deleteEntry} />}
        {page === 'success' && <SuccessPage habits={habitsApi.habits} entries={habitsApi.entries} books={booksApi.books} favorites={favoritesApi.favorites} removeFavorite={favoritesApi.removeFavorite} />}
      </main>

      <BottomNav page={page} onNavigate={setPage} />

      {showForm && <HabitForm initial={editing} onClose={() => setShowForm(false)} onSubmit={(data) => { editing ? habitsApi.updateHabit(editing.id, data) : habitsApi.addHabit(data); setShowForm(false) }} />}
      {historyHabit && <EntryPanel habit={habitsApi.habits.find(h => h.id === historyHabit.id) || historyHabit} entries={habitsApi.entries} onAdd={habitsApi.addEntry} onDelete={habitsApi.deleteEntry} onClose={() => setHistoryHabit(null)} />}
    </div>
  )
}
