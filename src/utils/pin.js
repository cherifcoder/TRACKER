const PIN_HASH_KEY = 'tracker-pin-hash-v1'
export const PIN_HASH_STORAGE_KEY = PIN_HASH_KEY

async function sha256(text) {
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
  }
  let h = 5381
  for (const c of text) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0
  return 'djb2-' + h.toString(16) // repli contextes non sécurisés anciens
}

export const getStoredPinHash = () => { try { return localStorage.getItem(PIN_HASH_KEY) } catch { return null } }
export const hasPin = () => !!getStoredPinHash()
export async function setPin(pin) { localStorage.setItem(PIN_HASH_KEY, await sha256(pin)) }
export async function verifyPin(pin) {
  const stored = getStoredPinHash()
  return !!stored && stored === await sha256(pin)
}
export function clearPin() { try { localStorage.removeItem(PIN_HASH_KEY) } catch {} }
