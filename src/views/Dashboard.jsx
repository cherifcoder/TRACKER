import { computeProgress, formatTotal, computeStreak } from '../utils/stats.js'
import { todayStr } from '../utils/date.js'
import ProgressRing from '../components/ProgressRing.jsx'
import HabitCard from '../components/HabitCard.jsx'
import InspirationSection from '../components/InspirationSection.jsx'

export default function Dashboard({ habits, entries, onQuickAdd, onToggleDay, onEdit, onDelete, onOpenHistory, onNewHabit, inspiration }) {
  const good = habits.filter(h => h.kind === 'good')
  const goals = good.filter(h => h.mode === 'counter')
  const others = good.filter(h => h.mode !== 'counter')
  const reached = good.filter(h => computeProgress(h, entries).status === 'reached')
  const bestStreak = good.reduce((m, h) => Math.max(m, computeStreak(h, entries)), 0)
  const closest = good.map(h => ({ h, p: computeProgress(h, entries) })).filter(x => x.p.status !== 'reached' && x.p.target > 0).sort((a, b) => b.p.pct - a.p.pct)[0] || null
  const today = todayStr()
  const dateLabel = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800 p-6 text-white shadow-lg sm:p-8">
        <p className="text-sm capitalize text-emerald-200/80">{dateLabel}</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Vos objectifs, votre constance.</h1>
        <p className="mt-1 text-sm text-emerald-100/80">Seules vos bonnes habitudes et vos objectifs chiffrés vivent ici — le reste est dans l'onglet Habitudes.</p>
        <div className="mt-5 flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-white/10 px-3.5 py-1.5 font-semibold">🎉 {reached.length} objectif(s) atteint(s)</span>
          <span className="rounded-full bg-white/10 px-3.5 py-1.5 font-semibold">🔥 Meilleure série : {bestStreak}j</span>
          <button onClick={onNewHabit} className="ml-auto rounded-full bg-amber-400 px-4 py-1.5 font-bold text-emerald-950 hover:bg-amber-300">+ Nouvelle habitude</button>
        </div>
      </section>

      {/* 🏆 Réussites — toujours visibles sur l'accueil pour motiver */}
      <section className="rounded-[2rem] bg-gradient-to-br from-amber-200 via-amber-100 to-amber-50 p-5 shadow-sm ring-1 ring-amber-300/70 sm:p-6" aria-label="Vos réussites">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏆</span>
          <h2 className="text-lg font-extrabold text-amber-900">Vos réussites</h2>
          <span className="ml-auto rounded-full bg-amber-900/10 px-3 py-1 text-xs font-bold text-amber-900">{reached.length} surpassé(s) 🎉</span>
        </div>
        {reached.length > 0 ? (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {reached.map(h => {
              const p = computeProgress(h, entries); const streak = computeStreak(h, entries)
              return (
                <div key={h.id} className="flex items-center gap-3 rounded-2xl bg-white/85 px-4 py-3 shadow-sm backdrop-blur">
                  <span className="text-2xl">🎉</span>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">{h.name}</p>
                    <p className="text-xs text-slate-500">{formatTotal(h, p)}{p.over > 0 ? ` · +${p.over.toLocaleString('fr-FR')} de dépassement` : ''}{streak >= 2 ? ` · 🔥 série ${streak}j` : ''}</p>
                  </div>
                  <span className="ml-auto shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">ATTEINT ✓</span>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="mt-3 flex flex-col items-center rounded-2xl bg-white/70 px-4 py-5 text-center">
            <p className="font-semibold text-amber-900">Votre première réussite apparaîtra ici ✨</p>
            {closest && closest.p.pct > 0
              ? <p className="mt-1 text-sm text-slate-600">Le plus proche du but : <b>{closest.h.name}</b> à {closest.p.pct}% — encore {closest.h.mode === 'duration' ? 'un effort' : `${closest.p.remaining.toLocaleString('fr-FR')} ${closest.h.unit || ''}`} pour décrocher le trophée 🏆</p>
              : <p className="mt-1 max-w-sm text-sm text-slate-500">Atteignez un premier objectif (invocations, sport, lecture…) et voyez-le briller ici, à chaque ouverture de l'app.</p>}
            <div className="mt-3 h-2.5 w-full max-w-sm overflow-hidden rounded-full bg-amber-900/10"><div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500" style={{ width: `${closest?.p.pct || 0}%` }} /></div>
          </div>
        )}
      </section>

      {/* Objectifs chiffrés en cours — mis en avant */}
      <section>
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-extrabold">🔢 Objectifs chiffrés en cours</h2>
          <span className="text-xs text-slate-400">Invocations, istighfar… cumuls de la période</span>
        </div>
        {goals.length === 0 && <div className="mt-3 rounded-[1.75rem] bg-white p-8 text-center text-sm text-slate-400 ring-1 ring-slate-900/5">Aucun objectif chiffré. <button onClick={onNewHabit} className="font-bold text-emerald-600 underline">Créez-en un →</button></div>}
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {goals.map(h => {
            const p = computeProgress(h, entries)
            const streak = computeStreak(h, entries)
            return (
              <article key={h.id} className="rounded-[1.75rem] bg-white p-5 shadow-sm ring-1 ring-slate-900/5 transition hover:shadow-md">
                <div className="flex items-center gap-4">
                  <ProgressRing pct={p.pct} color={p.status === 'reached' ? '#059669' : '#0d9488'}>
                    <span className="text-lg font-extrabold">{p.pct}%</span>
                    <span className="text-[10px] text-slate-400">de {p.target.toLocaleString('fr-FR')}</span>
                  </ProgressRing>
                  <div className="min-w-0">
                    <h3 className="truncate font-bold">{h.name}</h3>
                    <p className="text-sm text-slate-500">{formatTotal(h, p)}</p>
                    <p className="mt-0.5 text-xs">
                      {p.status === 'reached'
                        ? <span className="font-bold text-emerald-600">🎉 Objectif atteint {p.over > 0 ? `(+${p.over.toLocaleString('fr-FR')})` : ''}</span>
                        : <span className="font-medium text-teal-700">Reste {p.remaining.toLocaleString('fr-FR')} {h.unit || ''}</span>}
                      {streak >= 2 && <span className="ml-2 font-semibold text-orange-600">🔥 {streak}j</span>}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {[50, 100, 200].map(v => <button key={v} onClick={() => onQuickAdd(h.id, { value: v, date: today })} className="rounded-full bg-emerald-50 px-3.5 py-2 text-sm font-bold text-emerald-700 ring-1 ring-emerald-100 hover:bg-emerald-100">+{v}</button>)}
                  <button onClick={() => onOpenHistory(h)} className="ml-auto rounded-full px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100">Journal</button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* Autres bonnes habitudes */}
      {others.length > 0 && (
        <section>
          <h2 className="text-lg font-extrabold">🟢 Bonnes habitudes</h2>
          <p className="text-xs text-slate-400">Fréquence & durée : sport, lecture…</p>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            {others.map(h => <HabitCard key={h.id} habit={h} entries={entries} onQuickAdd={onQuickAdd} onToggleDay={onToggleDay} onEdit={onEdit} onDelete={onDelete} onOpenHistory={onOpenHistory} />)}
          </div>
        </section>
      )}

      <InspirationSection {...inspiration} />
    </div>
  )
}
