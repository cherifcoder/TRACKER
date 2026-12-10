import { useState } from 'react'

const CATS = ['Spirituel', 'Santé', 'Apprentissage', 'Écrans', 'Sport', 'Travail', 'Bien-être', 'Autre']

export default function HabitForm({ initial, onSubmit, onClose }) {
  const isEdit = !!initial?.id
  const [f, setF] = useState({
    name: initial?.name || '', category: initial?.category || 'Spirituel', kind: initial?.kind || 'good',
    period: initial?.period || 'day', mode: initial?.mode || 'counter',
    target: initial?.target ?? (initial?.mode === 'duration' ? 60 : 100), unit: initial?.unit || '',
  })
  const set = (k, v) => setF(p => ({ ...p, [k]: v }))
  const isDuration = f.mode === 'duration'
  const unitPlaceholder = f.mode === 'counter' ? 'ex. invocations' : f.mode === 'check_duration' ? 'ex. séances' : 'minutes'

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 pb-24 sm:p-4 sm:pb-4" onClick={onClose}>
      <form onClick={e => e.stopPropagation()} onSubmit={e => { e.preventDefault(); if (f.name.trim()) onSubmit({ ...f, target: +f.target || 0 }) }}
        className="flex max-h-[calc(100dvh-8rem)] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-h-[92vh] sm:rounded-3xl">
      <div className="overflow-y-auto px-6 pt-6">
        <div className="flex items-start justify-between">
          <div><h2 className="text-xl font-bold">{isEdit ? 'Modifier l’habitude' : 'Nouvelle habitude'}</h2>
          <p className="text-sm text-slate-500">{f.kind === 'bad' ? 'Objectif = limite à ne pas dépasser.' : 'Objectif = cible à atteindre sur la période.'}</p></div>
          <button type="button" onClick={onClose} className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">✕</button>
        </div>

        <label className="mt-5 block text-sm font-medium">Nom *<input required autoFocus value={f.name} onChange={e => set('name', e.target.value)} placeholder="Ex. Invocations, Lecture, TikTok…" className="mt-1 w-full rounded-xl border px-3 py-2.5" /></label>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <fieldset className="text-sm font-medium">Type
            <div className="mt-1 flex overflow-hidden rounded-xl border">
              <button type="button" aria-pressed={f.kind === 'good'} onClick={() => set('kind', 'good')} className={`flex-1 whitespace-nowrap px-2 py-3 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-inset ${f.kind === 'good' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 hover:bg-emerald-50'}`}>🟢 Bonne habitude</button>
              <button type="button" aria-pressed={f.kind === 'bad'} onClick={() => set('kind', 'bad')} className={`flex-1 whitespace-nowrap px-2 py-3 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-inset ${f.kind === 'bad' ? 'bg-rose-600 text-white' : 'bg-white text-slate-600 hover:bg-rose-50'}`}>🔴 Mauvaise</button>
            </div>
            <span className="mt-1 block text-xs font-normal text-slate-400">{f.kind === 'bad' ? 'L\'objectif devient une limite à ne pas dépasser.' : 'L\'objectif est une cible à atteindre.'}</span></fieldset>
          <label className="text-sm font-medium">Catégorie
            <select value={f.category} onChange={e => set('category', e.target.value)} className="mt-1 w-full min-w-0 rounded-xl border bg-white px-3 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-400">
              {CATS.map(c => <option key={c}>{c}</option>)}</select></label>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium">Période cible
            <select value={f.period} onChange={e => set('period', e.target.value)} className="mt-1 w-full min-w-0 rounded-xl border bg-white px-3 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-400">
              <option value="day">Quotidien — chaque jour</option><option value="week">Hebdomadaire — chaque semaine</option><option value="month">Mensuel — chaque mois</option></select></label>
          <label className="text-sm font-medium">Mode de mesure
            <select value={f.mode} onChange={e => set('mode', e.target.value)} className="mt-1 w-full min-w-0 rounded-xl border bg-white px-3 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-400">
              <option value="counter">Compteur (+50, +100…)</option>
              <option value="check_duration">Case à cocher + durée</option>
              <option value="duration">Durée en minutes</option></select>
            <span className="mt-1 block text-xs font-normal text-slate-400">{f.mode === 'counter' ? 'Ex. invocations : tapez +100 à chaque saisie, le cumul se calcule seul.' : f.mode === 'check_duration' ? 'Ex. sport : cochez le jour fait, ajoutez la durée en minutes.' : 'Ex. TikTok / lecture : saisissez le temps passé (30 = 30 min).'}</span></label>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium">{f.kind === 'bad' ? 'Limite (par période)' : 'Objectif (par période)'} *
            <input required type="number" min="0" step="any" value={f.target} onChange={e => set('target', e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2.5" />
            <span className="text-xs font-normal text-slate-400">{isDuration ? 'En minutes (30 = 30 min, 60 = 1h)' : f.mode === 'check_duration' ? 'Nombre de fois / jours cochés' : 'Total à cumuler sur la période'}</span></label>
          <label className="text-sm font-medium">Unité
            <input value={f.unit} onChange={e => set('unit', e.target.value)} placeholder={unitPlaceholder} className="mt-1 w-full rounded-xl border px-3 py-2.5" /></label>
        </div>

      </div>
        <div className="flex flex-col-reverse gap-2 border-t bg-white px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 sm:flex-row">
          <button type="button" onClick={onClose} className="min-h-12 rounded-xl border px-5 py-3 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400">Annuler</button>
          <button className="min-h-12 flex-1 rounded-xl bg-slate-900 py-3 font-semibold text-white shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">{isEdit ? 'Enregistrer' : 'Créer l’habitude'}</button>
        </div>
      </form>
    </div>
  )
}
