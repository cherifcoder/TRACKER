import { fetchWithTimeout } from './inspirationApi.js'

const EN_WORDS = /\b(the|and|you|your|will|with|that|this|have|from|they|once|more|when|what)\b/i

export function looksEnglish(text) {
  if (!text || /[\u0600-\u06FF]/.test(text)) return false // arabe : pas de traduction auto
  const matches = String(text).match(new RegExp(EN_WORDS.source, 'gi')) || []
  return matches.length >= 2
}

function chunks(text, max = 420) {
  const sentences = String(text).match(/[^.!?]+[.!?]*\s*/g) || [String(text)]
  const out = []
  let cur = ''
  for (const s of sentences) {
    if ((cur + s).length > max && cur) { out.push(cur.trim()); cur = s } else cur += s
    while (cur.length > max) { out.push(cur.slice(0, max).trim()); cur = cur.slice(max) }
  }
  if (cur.trim()) out.push(cur.trim())
  return out.slice(0, 4) // garde-fou : 4 appels max par élément
}

async function translateChunk(q) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=en|fr`
  const r = await fetchWithTimeout(url, 7000)
  if (!r.ok) throw new Error('translate ' + r.status)
  const j = await r.json()
  const t = j?.responseData?.translatedText
  if (!t || Number(j?.responseStatus) !== 200) throw new Error('translate shape')
  return t
}

// Traduction EN -> FR (MyMemory, gratuit sans clé). Retourne null si indisponible :
// l'UI affiche alors le texte original, sans casser l'affichage.
export async function translateEnToFr(text) {
  if (!text || !looksEnglish(text)) return null
  try {
    const parts = []
    for (const c of chunks(text)) parts.push(await translateChunk(c))
    const fr = parts.join(' ').trim()
    return fr && fr.toLowerCase() !== String(text).toLowerCase() ? fr : null
  } catch { return null }
}
