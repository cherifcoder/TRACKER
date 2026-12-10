import { useState } from 'react'
import { computeBookProgress, BOOK_STATUS } from '../utils/reading.js'
import { todayStr, formatDateFr, formatDuration, parseDurationInput } from '../utils/date.js'

function SessionForm({ book, onAdd }) {
  const [date, setDate] = useState(todayStr())
  const [pages, setPages] = useState('')
  const [currentPage, setCurrentPage] = useState('')
  const [duration, setDuration] = useState('')
  return (
    <form onSubmit={e => { e.preventDefault(); if (+pages > 0 || currentPage) { onAdd(book.id, { date, pages: +pages || 0, currentPage, durationMin: parseDurationInput(duration) }); setPages(''); setDuration('') } }} className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-slate-50 p-3 sm:grid-cols-5">
      <label className="text-xs font-medium">Date<input type="date" required value={date} onChange={e => setDate(e.target.value)} className="mt-1 w-full rounded-xl border bg-white px-2 py-2 text-sm" /></label>
      <label className="text-xs font-medium">Pages lues<input type="number" min="0" value={pages} onChange={e => setPages(e.target.value)} placeholder="20" className="mt-1 w-full rounded-xl border bg-white px-2 py-2 text-sm" /></label>
      <label className="text-xs font-medium">Page atteinte<input type="number" min="0" value={currentPage} onChange={e => setCurrentPage(e.target.value)} placeholder="optionnel" className="mt-1 w-full rounded-xl border bg-white px-2 py-2 text-sm" /></label>
      <label className="text-xs font-medium">Durée<input value={duration} onChange={e => setDuration(e.target.value)} placeholder="30 ou 1h15" className="mt-1 w-full rounded-xl border bg-white px-2 py-2 text-sm" /></label>
      <button className="self-end rounded-xl bg-emerald-600 py-2 text-sm font-semibold text-white">+ Séance</button>
    </form>
  )
}

function BookForm({ initial, onSubmit, onClose }) {
  const [f, setF] = useState({
    title: initial?.title || '', author: initial?.author || '', totalPages: initial?.totalPages ?? '',
    // Date de début : par défaut le jour d'enregistrement du livre (modifiable)
    startDate: initial?.startDate || todayStr(), deadline: initial?.deadline || '', note: initial?.note || '',
  })
  const set = (k, v) => setF(p => ({ ...p, [k]: v }))
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 pb-24 sm:items-center sm:p-4 sm:pb-4" onClick={onClose}>
      <form onClick={e => e.stopPropagation()} onSubmit={e => { e.preventDefault(); if (f.title.trim()) onSubmit(f) }} className="flex max-h-[calc(100dvh-8rem)] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-h-[92vh] sm:rounded-3xl">
        <div className="overflow-y-auto px-6 pt-6">
          <h2 className="text-xl font-bold">{initial ? 'Modifier le livre' : 'Ajouter un livre'}</h2>
          <label className="mt-4 block text-sm font-medium">Titre *<input required autoFocus value={f.title} onChange={e => set('title', e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2.5" /></label>
          <label className="mt-3 block text-sm font-medium">Auteur<input value={f.author} onChange={e => set('author', e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2.5" /></label>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium">Pages totales<input type="number" min="0" value={f.totalPages} onChange={e => set('totalPages', e.target.value)} placeholder="320" className="mt-1 w-full rounded-xl border px-3 py-2.5" /></label>
            <label className="text-sm font-medium">Date de début<input type="date" required value={f.startDate} onChange={e => set('startDate', e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2.5" /><span className="text-xs font-normal text-slate-400">Par défaut : aujourd'hui (jour d'enregistrement).</span></label>
          </div>
          <label className="mt-3 block text-sm font-medium">Date limite (optionnel)<input type="date" value={f.deadline} onChange={e => set('deadline', e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2.5" /><span className="text-xs font-normal text-slate-400">Vide = rythme libre, aucun calcul forcé.</span></label>
          <label className="mt-3 block text-sm font-medium">Notes<input value={f.note} onChange={e => set('note', e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2.5" /></label>
        </div>
        {/* Footer épinglé : toujours visible, jamais masqué par le menu du bas */}
        <div className="flex gap-2 border-t bg-white px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
          <button type="button" onClick={onClose} className="min-h-12 rounded-xl border px-5 py-3 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400">Annuler</button>
          <button className="min-h-12 flex-1 rounded-xl bg-slate-900 py-3 font-semibold text-white shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">Enregistrer</button>
        </div>
      </form>
    </div>
  )
}

export default function BookTracker({ books, addBook, updateBook, deleteBook, addSession, deleteSession }) {
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  return (
    <section className="mt-10">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-extrabold">📖 Suivi de lecture</h2>
          <p className="truncate text-xs text-slate-400">Pages/jour calculées si une date limite est fixée</p>
        </div>
        <button onClick={() => { setEditing(null); setShowForm(true) }} className="shrink-0 whitespace-nowrap rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow hover:bg-emerald-500">+ Livre</button>
      </div>
      {books.length === 0 && (
        <div className="mt-3 flex flex-col items-center rounded-[1.75rem] bg-white px-6 py-7 text-center shadow-sm ring-1 ring-slate-900/5">
          <span className="text-3xl">📖</span>
          <p className="mt-2 font-semibold">Aucun livre en cours</p>
          <p className="mt-1 max-w-xs text-sm text-slate-400">Ajoutez un livre, suivez vos pages lues — avec ou sans date limite.</p>
          <button onClick={() => { setEditing(null); setShowForm(true) }} className="mt-3 whitespace-nowrap rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-500">+ Ajouter un livre</button>
        </div>
      )}
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        {books.map(book => {
          const p = computeBookProgress(book)
          const st = BOOK_STATUS[p.status]
          return (
            <article key={book.id} className="rounded-[1.75rem] bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
              <div className="flex items-start justify-between gap-2">
                <div><h3 className="font-bold leading-tight">{book.title}</h3>{book.author && <p className="text-sm text-slate-500">{book.author}</p>}<p className="text-xs text-slate-400">📅 Commencé le {formatDateFr(book.startDate || todayStr())}{book.note ? ` · ${book.note}` : ''}</p></div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${st.cls}`}>{st.label}</span>
              </div>
              <div className="mt-3 flex justify-between text-sm"><span className="font-semibold">{p.pagesRead} / {p.totalPages} pages</span><span className="text-slate-500">{p.pct}%</span></div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${p.pct}%` }} /></div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-2xl bg-slate-50 p-2"><b className="block text-sm">{p.remaining}</b>restantes</div>
                <div className="rounded-2xl bg-slate-50 p-2"><b className="block text-sm">{p.currentPage}</b>page actuelle</div>
                <div className="rounded-2xl bg-slate-50 p-2"><b className="block text-sm">{formatDuration(p.totalMinutes)}</b>de lecture</div>
              </div>
              {p.status === 'on_track' && <p className="mt-3 rounded-2xl bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-800">🎯 Rythme conseillé : <b>{p.pacePerDay} page(s)/jour</b> pour finir avant le {formatDateFr(book.deadline)} (plus que {p.daysLeft} jour(s)).</p>}
              {p.status === 'late' && <p className="mt-3 rounded-2xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">⏰ Deadline dépassée ({formatDateFr(book.deadline)}) — il reste {p.remaining} page(s), relancez à votre rythme ou fixez une nouvelle date.</p>}
              {p.status === 'free' && <p className="mt-3 rounded-2xl bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">🕊️ Aucun délai fixé : progression libre, sans objectif quotidien imposé. Parfait.</p>}
              {p.status === 'finished' && <p className="mt-3 rounded-2xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">🎉 Livre terminé en {p.sessionsCount} séance(s), {formatDuration(p.totalMinutes)} de lecture au total.</p>}
              <SessionForm book={book} onAdd={addSession} />
              {(book.sessions || []).length > 0 && (
                <ul className="mt-2 divide-y text-sm">{[...book.sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4).map(s => (
                  <li key={s.id} className="flex items-center py-1.5"><span>{formatDateFr(s.date)} · +{s.pages}p{s.currentPage != null ? ` · p.${s.currentPage}` : ''}{s.durationMin ? ` · ${formatDuration(s.durationMin)}` : ''}</span>
                    <button onClick={() => deleteSession(book.id, s.id)} className="ml-auto text-xs font-semibold text-rose-600">Suppr.</button></li>))}
                </ul>)}
              <div className="mt-3 flex gap-2 border-t pt-3 text-sm">
                <button onClick={() => { setEditing(book); setShowForm(true) }} className="rounded-lg bg-slate-100 px-3 py-1.5">Modifier</button>
                <button onClick={() => { if (confirm(`Supprimer « ${book.title} » et ses séances ?`)) deleteBook(book.id) }} className="ml-auto rounded-lg px-3 py-1.5 text-rose-600 hover:bg-rose-50">Supprimer</button>
              </div>
            </article>
          )
        })}
      </div>
      {showForm && <BookForm initial={editing} onClose={() => setShowForm(false)} onSubmit={d => { editing ? updateBook(editing.id, d) : addBook(d); setShowForm(false) }} />}
    </section>
  )
}
