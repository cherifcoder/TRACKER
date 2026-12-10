const SOURCE_LABEL = { online: '● En ligne', cache: '◐ En cache', local: '💾 Local / offline' }

function CardShell({ title, subtitle, source, item, isFavorite, toggleFavorite, onRefresh, loading, children, dark }) {
  const fav = item ? isFavorite(item) : false
  return (
    <section className={`flex flex-col rounded-[1.75rem] p-5 shadow-sm ring-1 ${dark ? 'bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white ring-emerald-800' : 'bg-white ring-slate-900/5'}`}>
      {/* Ligne 1 : titre + badge source */}
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-bold">{title}</h3>
        {source && <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${dark ? 'bg-white/15 text-emerald-100' : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100'}`}>{SOURCE_LABEL[source] || source}</span>}
      </div>
      {subtitle && <p className={`mt-1 truncate text-xs ${dark ? 'text-emerald-200/70' : 'text-slate-400'}`}>{subtitle}</p>}
      {/* Ligne 2 : actions */}
      <div className="mt-3 flex items-center gap-2">
        <button onClick={onRefresh} disabled={loading} className={`rounded-full px-3.5 py-2 text-xs font-bold whitespace-nowrap transition disabled:opacity-50 ${dark ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
          ⟳ {loading ? 'Chargement…' : 'Nouveau'}
        </button>
        {item && (
          <button onClick={() => toggleFavorite(item)} className={`ml-auto rounded-full px-3.5 py-2 text-xs font-bold whitespace-nowrap transition ${fav ? 'bg-rose-500 text-white shadow' : dark ? 'bg-white text-emerald-900 hover:bg-rose-50 hover:text-rose-600' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-rose-300 hover:text-rose-600'}`}>
            {fav ? '♥ Favori ajouté' : '♡ Ajouter aux favoris'}
          </button>
        )}
      </div>
      <div className="mt-4 flex-1">{children}</div>
    </section>
  )
}

export default function InspirationSection({ quran, hadith, bookQuote, loading, onRefreshInspiration, onRefreshBook, isFavorite, toggleFavorite }) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-1">
        <h2 className="text-lg font-extrabold">✨ Inspiration du jour</h2>
        <span className="text-xs text-slate-400">1×/jour · ⭐ favoris dispo hors ligne</span>
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <CardShell dark title="📿 Verset du jour" subtitle={quran?.reference} source={quran?.source} item={quran} isFavorite={isFavorite} toggleFavorite={toggleFavorite} onRefresh={onRefreshInspiration} loading={loading}>
          {quran ? <>
            <p dir="rtl" lang="ar" className="text-right font-serif text-[1.35rem] leading-relaxed">{quran.arabic}</p>
            <p className="mt-3 text-[11px] font-bold uppercase tracking-wide text-emerald-300/80">Traduction française</p>
            <p className="mt-1 text-sm leading-relaxed text-emerald-50/95">« {quran.translation} »</p>
            <p className="mt-2 text-xs font-semibold text-amber-300">{quran.reference}</p>
          </> : <p className="text-sm text-emerald-200/70">Chargement du verset…</p>}
        </CardShell>

        <CardShell title="📜 Hadith du jour" subtitle={hadith?.narrator ? `Rapporté par ${hadith.narrator}` : ''} source={hadith?.origin} item={hadith} isFavorite={isFavorite} toggleFavorite={toggleFavorite} onRefresh={onRefreshInspiration} loading={loading}>
          {hadith ? <>
            {hadith.translationFr ? <>
              <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-600">🇫🇷 Traduction française</p>
              <p className="mt-1 text-[15px] leading-relaxed text-slate-800">« {hadith.translationFr} »</p>
              <p className="mt-3 border-t border-slate-100 pt-2 text-xs italic leading-relaxed text-slate-400">EN · {hadith.text}</p>
            </> : <p className="text-[15px] leading-relaxed text-slate-700">« {hadith.text} »</p>}
            <p className="mt-2 text-xs font-semibold text-emerald-700">{hadith.source}{hadith.ref ? ` · ${hadith.ref}` : ''}</p>
          </> : <p className="text-sm text-slate-400">Chargement du hadith…</p>}
        </CardShell>

        <CardShell title="📚 Citation de livre" subtitle={bookQuote ? `${bookQuote.book}${bookQuote.author ? ' — ' + bookQuote.author : ''}` : ''} source={bookQuote?.source} item={bookQuote} isFavorite={isFavorite} toggleFavorite={toggleFavorite} onRefresh={onRefreshBook} loading={loading}>
          {bookQuote ? <>
            <p className="font-serif text-[1.05rem] italic leading-relaxed text-slate-800">« {bookQuote.quote} »</p>
            {bookQuote.translationFr && <>
              <p className="mt-3 text-[11px] font-bold uppercase tracking-wide text-emerald-600">🇫🇷 Traduction française</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">« {bookQuote.translationFr} »</p>
            </>}
            <p className="mt-2 text-xs font-semibold text-indigo-600">{bookQuote.book}{bookQuote.author ? ` · ${bookQuote.author}` : ''}</p>
          </> : <p className="text-sm text-slate-400">Chargement de la citation…</p>}
        </CardShell>
      </div>
    </div>
  )
}
