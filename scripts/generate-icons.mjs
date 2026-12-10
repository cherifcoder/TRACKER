// Régénère toutes les icônes PNG depuis public/favicon.svg (source officielle du logo).
// Usage : npm install -D sharp && node scripts/generate-icons.mjs
import sharp from 'sharp'

const SRC = 'public/favicon.svg'
const BG = { r: 17, g: 144, b: 104, alpha: 1 } // #119068 — fond du masque PWA
const jobs = [
  ['favicon-32.png', 32],
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
]
for (const [name, size] of jobs) {
  await sharp(SRC).resize(size, size).png().toFile(`public/${name}`)
  console.log('ok', name, size)
}
// Maskable : logo à 80 % centré sur fond plein (aucune coupure aux formes d'icônes)
const S = 512, inner = Math.round(S * 0.8), pad = Math.round((S - inner) / 2)
await sharp(SRC).resize(inner, inner).extend({ top: pad, bottom: S - inner - pad, left: pad, right: S - inner - pad, background: BG }).png().toFile('public/icon-maskable-512.png')
console.log('ok icon-maskable-512.png', S)

// --- Icônes de lancement Android : MÊME logo que dans l'app, régénéré depuis favicon.svg ---
// Legacy (ic_launcher / ic_launcher_round) : artwork plein cadre à chaque densité.
// Adaptative (ic_launcher_foreground) : artwork à 66 % centré sur transparent (safe zone 108dp).
const DENSITIES = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 }
const transparent = { r: 0, g: 0, b: 0, alpha: 0 }
for (const [density, size] of Object.entries(DENSITIES)) {
  const dir = `android/app/src/main/res/mipmap-${density}`
  await sharp(SRC).resize(size, size).png().toFile(`${dir}/ic_launcher.png`)
  await sharp(SRC).resize(size, size).png().toFile(`${dir}/ic_launcher_round.png`)
  const canvas = Math.round(size * 2.25) // 108dp
  const art = Math.round(canvas * 0.66)
  const padF = Math.round((canvas - art) / 2)
  await sharp(SRC).resize(art, art).extend({ top: padF, bottom: canvas - art - padF, left: padF, right: canvas - art - padF, background: transparent }).png().toFile(`${dir}/ic_launcher_foreground.png`)
  console.log('ok android', density, size)
}
