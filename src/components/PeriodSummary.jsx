import { computeProgress, formatTotal } from '../utils/stats.js'
import { PERIOD_FR, periodLabel } from '../utils/date.js'

export default function PeriodSummary({ habits, entries }) {
  return (
    <section className="mt-8 rounded-3xl border bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold">📊 Bilan de fin de période</h2>
      <p className="text-sm text-slate-500">Cumul réalisé vs objectif sur la période en cours de chaque habitude.</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead><tr className="border-b text-slate-400"><th className="py-2 pr-3">Habitude</th><th className="py-2 pr-3">Période</th><th className="py-2 pr-3">Cumul / Objectif</th><th className="py-2 pr-3">Progression</th><th className="py-2">Statut</th></tr></thead>
          <tbody>
            {habits.map(h => {
              const p = computeProgress(h, entries)
              const status = h.kind === 'bad'
                ? (p.status === 'exceeded' ? ['❌ Non atteint (limite dépassée)', 'text-rose-600'] : ['✅ Limite respectée', 'text-emerald-600'])
                : (p.status === 'reached' ? ['🎉 Objectif atteint', 'text-emerald-600'] : ['⏳ En cours', 'text-indigo-600'])
              return (
                <tr key={h.id} className="border-b last:border-0">
                  <td className="py-2.5 pr-3 font-medium">{h.name}</td>
                  <td className="py-2.5 pr-3 text-slate-500">{PERIOD_FR[h.period]}<span className="block text-xs">{periodLabel(h.period)}</span></td>
                  <td className="py-2.5 pr-3">{formatTotal(h, p)}</td>
                  <td className="py-2.5 pr-3"><div className="flex items-center gap-2"><div className="h-2 w-28 rounded-full bg-slate-100 overflow-hidden"><div className={`h-full ${h.kind === 'bad' && p.status === 'exceeded' ? 'bg-rose-500' : 'bg-indigo-500'}`} style={{ width: `${p.pct}%` }} /></div>{p.pct}%</div></td>
                  <td className={`py-2.5 font-semibold ${status[1]}`}>{status[0]}</td>
                </tr>)})}
            {habits.length === 0 && <tr><td colSpan={5} className="py-4 text-slate-400">Aucune habitude.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  )
}
