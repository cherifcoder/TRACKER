const SOURCE_LABEL = { online: '● En ligne', cache: '◐ Cache', local: '💾 Local / offline' }

function FavButton({ item, isFavorite, toggleFavorite }) {
  if (!item) return null
  const fav = isFavorite(item)
  return (
    <button onClick={() => toggleFavorite(item)} title="Favoris (disponible hors ligne)"
      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${fav ? 'bg-rose-500 text-white shadow' : 'bg-white/70 text-slate-600 ring-1 ring-slate-200 hover:ring-rose-300'}`}>
      {fav ? '♥ Dans les favoris' : '♡ Favori'}
    </button>
  )
}
function RefreshButton({ onClick, loading }) {
  return <button onClick={onClick} disabled={loading} title="Nouvel élément (en ligne)" className="rounded-full bg-white/70 px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 disabled:opacity-50">⟳ {loading ? '…' : 'Nouveau'}</button>
}
function CardShell({ title, subtitle, source, item, isFavorite, toggleFavorite, onRefresh, loading, children, dark }) {
  return (
    <section className={`rounded-[1.75rem] p-5 shadow-sm ring-1 ${dark ? 'bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white ring-emerald-800' : 'bg-white ring-slate-900/5'}`}>
      <div className="flex items-center gap-2">
        <h3 className="font-bold">{title}</h3>
        {source && <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${dark ? 'bg-white/15 text-emerald-100' : 'bg-emerald-50 text-emerald-700'}`}>{SOURCE_LABEL[source] || source}</span>}
        <div className="ml-auto flex gap-1.5"><RefreshButton onClick={onRefresh} loading={loading} /><FavButton item={item} isFavorite={isFavorite} toggleFavorite={toggleFavorite} /></div>
      </div>
      {subtitle && <p className={`mt-0.5 text-xs ${dark ? 'text-emerald-200/70' : 'text-slate-400'}`}>{subtitle}</p>}
      <div className="mt-3">{children}</div>
    </section>
  )
}

export default function InspirationSection({ quran, hadith, bookQuote, loading, onRefreshInspiration, onRefreshBook, isFavorite, toggleFavorite }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-extrabold">✨ Inspiration du jour</h2>
        <span className="text-xs text-slate-400">1×/jour · favoris dispo hors ligne 💾</span>
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <CardShell dark title="📿 Verset du Coran" subtitle={quran?.reference} source={quran?.source} item={quran} isFavorite={isFavorite} toggleFavorite={toggleFavorite} onRefresh={onRefreshInspiration} loading={loading}>
          {quran ? <>
            <p dir="rtl" lang="ar" className="text-right font-serif text-[1.35rem] leading-relaxed">{quran.arabic}</p>
            <p className="mt-2 text-sm text-emerald-50/90">« {quran.translation} »</p>
          </> : <p className="text-emerald-200/70 text-sm">Chargement…</p>}
        </CardShell>

        <CardShell title="📜 Hadith" subtitle={hadith?.narrator ? `Rapporté par ${hadith.narrator}` : ''} source={hadith?.origin} item={hadith} isFavorite={isFavorite} toggleFavorite={toggleFavorite} onRefresh={onRefreshInspiration} loading={loading}>
          {hadith ? <>
            <p className="text-[15px] leading-relaxed text-slate-700">« {hadith.text} »</p>
            <p className="mt-2 text-xs font-semibold text-emerald-700">{hadith.source}{hadith.ref ? ` · ${hadith.ref}` : ''}</p>
          </> : <p className="text-slate-400 text-sm">Chargement…</p>}
        </CardShell>

        <CardShell title="📚 Citation de livre" subtitle={bookQuote ? `${bookQuote.book}${bookQuote.author ? ' — ' + bookQuote.author : ''}` : ''} source={bookQuote?.source} item={bookQuote} isFavorite={isFavorite} toggleFavorite={toggleFavorite} onRefresh={onRefreshBook} loading={loading}>
          {bookQuote ? <>
            <p className="font-serif text-[1.05rem] italic leading-relaxed text-slate-800">« {bookQuote.quote} »</p>
            <p className="mt-2 text-xs font-semibold text-indigo-600">{bookQuote.book}{bookQuote.author ? ` · ${bookQuote.author}` : ''}</p>
          </> : <p className="text-slate-400 text-sm">Chargement…</p>}
        </CardShell>
      </div>
    </div>
  )
}
