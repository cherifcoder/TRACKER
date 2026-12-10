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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={onClose}>
      <form onClick={e => e.stopPropagation()} onSubmit={e => { e.preventDefault(); if (f.name.trim()) onSubmit({ ...f, target: +f.target || 0 }) }}
        className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div><h2 className="text-xl font-bold">{isEdit ? 'Modifier l’habitude' : 'Nouvelle habitude'}</h2>
          <p className="text-sm text-slate-500">{f.kind === 'bad' ? 'Objectif = limite à ne pas dépasser.' : 'Objectif = cible à atteindre sur la période.'}</p></div>
          <button type="button" onClick={onClose} className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">✕</button>
        </div>

        <label className="mt-5 block text-sm font-medium">Nom *<input required autoFocus value={f.name} onChange={e => set('name', e.target.value)} placeholder="Ex. Invocations, Lecture, TikTok…" className="mt-1 w-full rounded-xl border px-3 py-2.5" /></label>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="text-sm font-medium">Type
            <div className="mt-1 flex rounded-xl border overflow-hidden">
              <button type="button" onClick={() => set('kind', 'good')} className={`flex-1 px-2 py-2.5 text-sm ${f.kind === 'good' ? 'bg-emerald-600 text-white' : 'bg-white'}`}>🟢 Bonne</button>
              <button type="button" onClick={() => set('kind', 'bad')} className={`flex-1 px-2 py-2.5 text-sm ${f.kind === 'bad' ? 'bg-rose-600 text-white' : 'bg-white'}`}>🔴 Mauvaise</button>
            </div></label>
          <label className="text-sm font-medium">Catégorie
            <select value={f.category} onChange={e => set('category', e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2.5 bg-white">
              {CATS.map(c => <option key={c}>{c}</option>)}</select></label>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="text-sm font-medium">Période cible
            <select value={f.period} onChange={e => set('period', e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2.5 bg-white">
              <option value="day">Quotidien</option><option value="week">Hebdomadaire</option><option value="month">Mensuel</option></select></label>
          <label className="text-sm font-medium">Mode de mesure
            <select value={f.mode} onChange={e => set('mode', e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2.5 bg-white">
              <option value="counter">Compteur numérique (+50, +100…)</option>
              <option value="check_duration">Case à cocher + durée</option>
              <option value="duration">Durée (min) — ex. TikTok</option></select></label>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="text-sm font-medium">{f.kind === 'bad' ? 'Limite (par période)' : 'Objectif (par période)'} *
            <input required type="number" min="0" step="any" value={f.target} onChange={e => set('target', e.target.value)} className="mt-1 w-full rounded-xl border px-3 py-2.5" />
            <span className="text-xs font-normal text-slate-400">{isDuration ? 'En minutes (30 = 30 min, 60 = 1h)' : f.mode === 'check_duration' ? 'Nombre de fois / jours cochés' : 'Total à cumuler sur la période'}</span></label>
          <label className="text-sm font-medium">Unité
            <input value={f.unit} onChange={e => set('unit', e.target.value)} placeholder={unitPlaceholder} className="mt-1 w-full rounded-xl border px-3 py-2.5" /></label>
        </div>

        <div className="mt-5 flex gap-2">
          <button className="flex-1 rounded-xl bg-slate-900 py-3 font-semibold text-white">{isEdit ? 'Enregistrer' : 'Créer l’habitude'}</button>
          <button type="button" onClick={onClose} className="rounded-xl border px-5 py-3">Annuler</button>
        </div>
      </form>
    </div>
  )
}
