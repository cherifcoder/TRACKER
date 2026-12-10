export default function DataModal({ onExport, onImportClick, onResetAll, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} className="w-full max-w-sm rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between">
          <div><h2 className="text-lg font-bold">💾 Données &amp; Sauvegarde</h2><p className="text-sm text-slate-500">Tout reste sur votre appareil (localStorage).</p></div>
          <button onClick={onClose} aria-label="Fermer" className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">✕</button>
        </div>
        <div className="mt-5 space-y-2">
          <button onClick={onExport} className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-left font-semibold text-white">⬇ Exporter en JSON<span className="block text-xs font-normal text-slate-300">Sauvegarde complète (habitudes + saisies)</span></button>
          <button onClick={onImportClick} className="w-full rounded-2xl bg-slate-100 px-4 py-3 text-left font-semibold">⬆ Importer un JSON<span className="block text-xs font-normal text-slate-500">Restaurer une sauvegarde exportée</span></button>
          <button onClick={() => { onClose(); onResetAll() }} className="w-full rounded-2xl bg-rose-50 px-4 py-3 text-left font-semibold text-rose-700 ring-1 ring-rose-200">↺ Réinitialiser les données<span className="block text-xs font-normal text-rose-400">Tout effacer et repartir à zéro (le code PIN est conservé)</span></button>
        </div>
      </div>
    </div>
  )
}
