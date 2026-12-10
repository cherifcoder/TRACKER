import { useState, useEffect, useCallback } from 'react'
import AppLogo from './AppLogo.jsx'
import { hasPin, setPin, verifyPin, clearPin } from '../utils/pin.js'

const UNLOCKED_KEY = 'tracker-unlocked'
export const isUnlockedSession = () => { try { return sessionStorage.getItem(UNLOCKED_KEY) === '1' } catch { return false } }

function shuffled() {
  const a = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

export default function PinGate({ onUnlock, onResetAll }) {
  const isSetup = !hasPin()
  const [step, setStep] = useState(isSetup ? 1 : 0) // setup: 1=créer, 2=confirmer ; unlock: 0
  const [firstPin, setFirstPin] = useState('')
  const [entered, setEntered] = useState('')
  const [error, setError] = useState('')
  const [keys, setKeys] = useState(shuffled)
  const reshuffle = useCallback(() => setKeys(shuffled()), [])

  const finish = () => { try { sessionStorage.setItem(UNLOCKED_KEY, '1') } catch {} onUnlock() }

  const submitCode = useCallback(async (code) => {
    if (step === 0) {
      if (await verifyPin(code)) finish()
      else { setError('Code incorrect. Réessayez.'); setEntered(''); reshuffle() }
    } else if (step === 1) {
      setFirstPin(code); setEntered(''); setStep(2); setError(''); reshuffle()
    } else {
      if (code === firstPin) { await setPin(code); finish() }
      else { setError('Les deux codes ne correspondent pas. Recommencez.'); setEntered(''); setFirstPin(''); setStep(1); reshuffle() }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, firstPin])

  const press = useCallback((d) => {
    if (entered.length >= 4) return
    const next = entered + String(d)
    setEntered(next); setError(''); reshuffle() // positions mélangées après chaque touche
    if (next.length === 4) submitCode(next)
  }, [entered, reshuffle, submitCode])

  const backspace = useCallback(() => { setEntered(e => e.slice(0, -1)); reshuffle() }, [reshuffle])

  useEffect(() => {
    const onKey = (e) => {
      if (/^[0-9]$/.test(e.key)) press(e.key)
      else if (e.key === 'Backspace') backspace()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [press, backspace])

  const forgot = () => {
    if (!confirm('Code oublié ? Toute l\'application sera réinitialisée (code + données effacés) et vous en créerez un nouveau.')) return
    clearPin(); onResetAll?.()
  }

  const title = step === 0 ? 'Entrez votre code' : step === 1 ? 'Créez votre code à 4 chiffres' : 'Confirmez le même code'
  const subtitle = step === 0 ? 'Saisissez le code choisi à votre première connexion.' : step === 1 ? 'Choisissez un code facile à retenir, difficile à deviner.' : 'Retapez exactement le même code pour valider.'

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 p-4 text-white">
      <div className="w-full max-w-sm">
        <div className="flex justify-center"><AppLogo variant="light" size={76} /></div>

        <div className="mt-8 rounded-[2rem] bg-white p-6 text-slate-900 shadow-2xl">
          <h2 className="text-center text-lg font-extrabold">{step === 0 ? '🔐 ' : '✨ '}{title}</h2>
          <p className="mt-1 text-center text-sm text-slate-500">{subtitle}</p>
          {step === 2 && <p className="mt-1 text-center text-xs font-semibold text-emerald-600">Étape 2/2 · confirmation</p>}

          <div className="mt-5 flex items-center justify-center gap-3" aria-label={`${entered.length} chiffre(s) saisi(s)`}>
            {[0, 1, 2, 3].map(i => <span key={i} className={`h-4 w-4 rounded-full border-2 transition ${i < entered.length ? 'border-emerald-600 bg-emerald-600' : 'border-slate-300 bg-white'}`} />)}
          </div>
          {error && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-center text-sm font-semibold text-rose-600">{error}</p>}

          <div className="mt-5 grid grid-cols-3 gap-2.5" role="group" aria-label="Clavier numérique mélangé">
            {keys.slice(0, 9).map(d => (
              <button key={d} type="button" onClick={() => press(d)} aria-label={`Chiffre ${d}`}
                className="h-14 rounded-2xl bg-slate-100 text-xl font-bold text-slate-800 shadow-sm transition hover:bg-emerald-100 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">{d}</button>
            ))}
            <button type="button" onClick={backspace} aria-label="Effacer le dernier chiffre" className="h-14 rounded-2xl bg-slate-50 text-lg font-bold text-slate-500 ring-1 ring-slate-200 transition hover:bg-slate-100 active:scale-95">⌫</button>
            <button type="button" onClick={() => press(keys[9])} aria-label={`Chiffre ${keys[9]}`}
              className="h-14 rounded-2xl bg-slate-100 text-xl font-bold text-slate-800 shadow-sm transition hover:bg-emerald-100 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">{keys[9]}</button>
            <button type="button" onClick={() => { setEntered(''); reshuffle() }} aria-label="Remélanger le clavier"
              className="h-14 rounded-2xl bg-amber-50 text-sm font-bold text-amber-700 ring-1 ring-amber-200 transition hover:bg-amber-100 active:scale-95">⟲ Mélanger</button>
          </div>
          <p className="mt-3 text-center text-[11px] text-slate-400">🔀 Les positions changent à chaque touche — le clavier physique fonctionne aussi.</p>

          {step === 0 && (
            <button type="button" onClick={forgot} className="mt-2 w-full rounded-2xl py-2 text-sm font-medium text-slate-400 hover:bg-slate-50 hover:text-rose-600">
              Code oublié ? Réinitialiser l'app (données effacées)
            </button>
          )}
        </div>
        <p className="mt-4 text-center text-xs text-emerald-100/50">Votre code reste sur cet appareil, jamais envoyé en ligne.</p>
      </div>
    </div>
  )
}
