import bookQuotes from '../data/bookQuotes.json'
import localInspiration from '../data/localInspiration.json'

export async function fetchWithTimeout(url, ms = 8000) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), ms)
  try { return await fetch(url, { signal: ctrl.signal }) } finally { clearTimeout(t) }
}

// Choix déterministe par date : même élément toute la journée, change le lendemain.
function pickByDay(list, dateStr) {
  let hash = 0
  for (const c of dateStr) hash = (hash * 31 + c.charCodeAt(0)) >>> 0
  return list[hash % list.length]
}

export function localQuran(dateStr) { return { type: 'quran', ...pickByDay(localInspiration.quran, dateStr), source: 'local' } }
export function localHadith(dateStr) { return { type: 'hadith', ...pickByDay(localInspiration.hadith, dateStr), origin: 'cache' } }
export function localBookQuote(dateStr) { return { type: 'book', ...pickByDay(bookQuotes, dateStr), source: 'local' } }
export function randomLocalBookQuote() { return { type: 'book', ...bookQuotes[Math.floor(Math.random() * bookQuotes.length)], source: 'local' } }

export async function fetchQuranOnline() {
  const r = await fetchWithTimeout('https://api.alquran.cloud/v1/ayah/random/editions/quran-uthmani,fr.hamidullah')
  if (!r.ok) throw new Error('quran api ' + r.status)
  const j = await r.json()
  const ar = j?.data?.[0], fr = j?.data?.[1]
  if (!ar?.text || !fr?.text) throw new Error('quran shape')
  const surah = ar.surah?.englishName || ar.surah?.name || ''
  return {
    type: 'quran', arabic: ar.text, translation: fr.text,
    reference: `Sourate ${ar.surah?.number ?? ''} (${surah}), verset ${ar.numberInSurah ?? ''}`.trim(),
    source: 'online',
  }
}

export async function fetchHadithOnline() {
  // 1) ummahapi
  try {
    const r = await fetchWithTimeout('https://ummahapi.com/api/hadith/random')
    if (!r.ok) throw new Error('ummahapi ' + r.status)
    const j = await r.json()
    const h = j?.data || j?.hadith || j
    const text = h?.english || h?.hadith || h?.text || h?.content || h?.arabic
    const refLabel = [h?.collection_name, h?.hadithnumber].filter(Boolean).join(' ')
    if (text) return { type: 'hadith', text, narrator: h?.narrator || h?.by || '', source: h?.source || h?.book || refLabel || 'UmmahAPI', ref: h?.grade || h?.ref || '', origin: 'online', apiSource: 'ummahapi' }
    throw new Error('ummahapi shape')
  } catch (_) { /* repli jsdelivr / local ci-dessous */ }
  // 2) fawazahmed0 (Bukhari en anglais, fichier JSON statique)
  const r = await fetchWithTimeout('https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-bukhari.json', 15000)
  if (!r.ok) throw new Error('hadith jsdelivr ' + r.status)
  const j = await r.json()
  const list = j?.hadiths || []
  if (!list.length) throw new Error('hadith list empty')
  const h = list[Math.floor(Math.random() * list.length)]
  return { type: 'hadith', text: h.text, narrator: '', source: `Sahih al-Bukhari ${h.hadithnumber ?? ''}`.trim(), origin: 'online', apiSource: 'fawazahmed0' }
}

function normalizeBookQuote(raw) {
  // Forme inconnue/variable de recite.onrender.com : on lit de façon défensive.
  const q = raw?.quote || raw?.text || raw?.content || raw?.data?.quote || raw?.data?.text
  const book = raw?.book || raw?.title || raw?.book_title || raw?.data?.book || raw?.data?.title
  const author = raw?.author || raw?.data?.author || ''
  if (!q || !book) return null // pas de titre de livre => invalide, on bascule sur le local
  return { type: 'book', id: raw?.id ? 'online-' + raw.id : 'online-' + Math.abs([...q].reduce((a, c) => a + c.charCodeAt(0), 0)), quote: q, book, author, source: 'online' }
}

export async function fetchBookQuoteOnline() {
  const r = await fetchWithTimeout('https://recite.onrender.com/random/quote-from-db', 8000)
  if (!r.ok) throw new Error('recite ' + r.status)
  const item = normalizeBookQuote(await r.json())
  if (!item) throw new Error('recite: pas de titre de livre')
  return item
}

export async function fetchBookQuoteWithFallback(dateStr) {
  try { return await fetchBookQuoteOnline() }
  catch { return localBookQuote(dateStr) }
}
