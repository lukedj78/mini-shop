// Draws the shop's objects as stacked print layers and writes them to public/art/. Run it after changing a shape:
//   node scripts/art.mjs
// Each shape is a radius for every angle `t` and height `z` (0 at the plate, 1 at the top). The drawing stops part of
// the way up: the last layer is the one being printed, in DESIGN.md's ember.
import { mkdirSync, writeFileSync } from 'node:fs'

const { cos, sin, sqrt, max, min, PI } = Math
const smooth = (a, b, x) => {
  const p = min(1, max(0, (x - a) / (b - a)))
  return p * p * (3 - 2 * p)
}

const SHAPES = {
  'vaso-a-spirale': { height: 96, layers: 34, r: (t, z) => (34 + 16 * sin(z * 2.6 + 0.35) - 10 * z) * (1 + 0.13 * cos(5 * (t + z * 1.5))) },
  'ingranaggio-a-sedici-denti': { height: 26, layers: 10, points: 72, r: (t) => 44 + 5.5 * max(-1, min(1, cos(16 * t) * 2.6)) },
  'paralume-a-coste': { height: 74, layers: 28, points: 72, r: (t, z) => (54 - 30 * z ** 1.15) * (1 + 0.045 * cos(24 * t)) },
  'manopola-zigrinata': { height: 44, layers: 17, points: 80, r: (t, z) => (z < 0.12 ? 34 : (30 - 2 * z) * (1 + 0.05 * cos(20 * t))) },
  'portapenne-esagonale': {
    height: 86,
    layers: 30,
    r: (t, z) => {
      const side = PI / 3
      return 30 / cos(((t + z * 0.55) % side) - side / 2)
    },
  },
  'razzo-da-scrivania': {
    height: 116,
    layers: 40,
    points: 72,
    r: (t, z) => {
      const body = z > 0.35 ? 17 * sqrt(max(0, 1 - (max(0, z - 0.35) / 0.68) ** 2)) + 1.5 : 14 + (5 * z) / 0.35
      return body + 24 * max(0, (0.36 - z) / 0.36) * max(0, cos(4 * t)) ** 14
    },
  },
  'torre-degli-scacchi': { height: 88, layers: 31, r: (_, z) => (z < 0.1 ? 32 : z < 0.2 ? 28 - 20 * (z - 0.1) : z < 0.7 ? 26 - 14 * (z - 0.2) : 25) },
  trottola: { height: 76, layers: 28, r: (_, z) => (z < 0.55 ? 3 + 43 * smooth(0, 0.55, z) ** 0.9 : z < 0.68 ? 46 - 34 * smooth(0.55, 0.68, z) : 5) },
}

function draw({ height, layers, points = 48, r }, { upTo = 0.74, layers: count = layers, points: detail = points } = {}) {
  const drawn = max(2, Math.round(count * upTo))
  const rings = Array.from({ length: drawn }, (_, i) => {
    const z = i / (count - 1)
    return Array.from({ length: detail }, (_, j) => {
      const t = (2 * PI * j) / detail
      return [r(t, z) * cos(t), r(t, z) * sin(t) * 0.38 - z * height]
    })
  })
  const all = rings.flat()
  const xs = all.map(([x]) => x)
  const ys = all.map(([, y]) => y)
  const box = [min(...xs) - 2, min(...ys) - 3, max(...xs) - min(...xs) + 4, max(...ys) - min(...ys) + 6]
  const [x0, y0, w, h] = box.map((n) => n.toFixed(1))
  const path = (ring) => `M${ring.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`
  const last = rings.pop()
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${(box[2] * 4).toFixed(0)}" height="${(box[3] * 4).toFixed(0)}" viewBox="${x0} ${y0} ${w} ${h}"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${x0}" y1="0" x2="${(box[0] + box[2]).toFixed(1)}" y2="0"><stop offset="0" stop-color="#77726D"/><stop offset=".28" stop-color="#F1EDE8"/><stop offset=".62" stop-color="#8B8681"/><stop offset="1" stop-color="#3B3836"/></linearGradient></defs><g fill="#211F1E" stroke="url(#g)" stroke-width=".62" stroke-linejoin="round">${rings.map((ring) => `<path d="${path(ring)}"/>`).join('')}</g><path d="${path(last)}" fill="#2B2725" stroke="#E66F27" stroke-width="1.5" stroke-linejoin="round"/></svg>\n`
}

const out = new URL('../public/art/', import.meta.url)
mkdirSync(out, { recursive: true })
const write = (name, svg) => writeFileSync(new URL(`${name}.svg`, out), svg)

for (const [slug, shape] of Object.entries(SHAPES)) {
  write(slug, draw(shape))
  // For thumbnails: fewer layers, so they stay apart when small.
  write(`${slug}-small`, draw(shape, { layers: 14 }))
}
write('hero', draw(SHAPES['vaso-a-spirale'], { layers: 44, upTo: 0.7, points: 140 }))
write('first-layer', draw(SHAPES['portapenne-esagonale'], { upTo: 0.07 }))
