import { useState } from 'react'
import Logo from './Logo.jsx'

const PIN_KEY = 'tracker-pin'
const UNLOCKED_KEY = 'tracker-unlocked'

function freshPin() { return String(Math.floor(Math.random() * 10000)).padStart(4, '0') }
function initialPin() {
  try {
    const existing = sessionStorage.getItem(PIN_KEY)
    if (existing) return existing
    const p = freshPin(); sessionStorage.setItem(PIN_KEY, p); return p
  } catch { return freshPin() }
}

export default function PinGate({ onUnlock }) {
  const [pin] = useState(initialPin)
  const [code, setCode] = useState('')
  const [error, setError] = useState(false)
  const [displayPin, setDisplayPin] = useState(pin)

  const regenerate = () => {
    const p = freshPin()
    try { sessionStorage.setItem(PIN_KEY, p) } catch {}
    setDisplayPin(p); setCode(''); setError(false)
  }
  const submit = (e) => {
    e.preventDefault()
    if (code === displayPin) { try { sessionStorage.setItem(UNLOCKED_KEY, '1') } catch {} onUnlock() }
    else { setError(true); setCode('') }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 p-4 text-white">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center">
          <Logo size={84} />
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight">TRACKER</h1>
          <p className="mt-1 text-sm text-emerald-100/70">Habit & Goal Tracker</p>
        </div>
        <form onSubmit={submit} className="mt-8 rounded-[2rem] bg-white p-6 text-slate-900 shadow-2xl">
          <p className="text-center text-sm font-medium text-slate-500">🔐 Votre code d'accès du moment<br /><span className="text-xs text-slate-400">(il change à chaque lancement de l'app)</span></p>
          <p className="mt-3 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50 py-3 text-center font-mono text-4xl font-extrabold tracking-[0.5em] text-emerald-800">{displayPin}</p>
          <input autoFocus inputMode="numeric" pattern="[0-9]*" maxLength={4} value={code}
            onChange={e => { setCode(e.target.value.replace(/\D/g, '')); setError(false) }}
            placeholder="••••" aria-label="Code à 4 chiffres"
            className={`mt-4 w-full rounded-2xl border px-4 py-3.5 text-center font-mono text-2xl tracking-[0.4em] outline-none focus:ring-2 ${error ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-200 focus:ring-emerald-300'}`} />
          {error && <p className="mt-2 text-center text-sm font-semibold text-rose-600">Code incorrect, réessayez avec le code affiché ci-dessus.</p>}
          <button className="mt-4 w-full rounded-2xl bg-emerald-600 py-3.5 font-bold text-white shadow hover:bg-emerald-500">Déverrouiller</button>
          <button type="button" onClick={regenerate} className="mt-2 w-full rounded-2xl py-2 text-sm font-medium text-slate-500 hover:bg-slate-50">🔄 Nouveau code aléatoire</button>
        </form>
        <p className="mt-4 text-center text-xs text-emerald-100/50">Écran de démonstration : le code est affiché à l'écran à chaque lancement.</p>
      </div>
    </div>
  )
}
export const isUnlockedSession = () => { try { return sessionStorage.getItem(UNLOCKED_KEY) === '1' } catch { return false } }
