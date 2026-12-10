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
