export const C = {
  black: '#050707',
  charcoal: '#101412',
  gold: '#C5A06A',
  champagne: '#E0BD86',
  turquoise: '#16A6A0',
  ivory: '#E8E2D8',
  gray: '#AAA9A3',
  bronze: '#705337',
  crimson: '#D45A4A',
  lapis: '#284B7A',
  violet: '#7E57C2',
}

export const VIEW_H = 540
export const G = 440
export const STEP = 1 / 120
export const GRAVITY = 2100
export const JUMP_V = 760
export const JUMP_CUT = -360
export const WALK = 235
export const RUN = 345

// Skill Physics Constants
export const DASH_V = 660
export const DASH_DUR = 0.19
export const DASH_CD = 0.85

export const STOMP_V = 980

export const VISION_DUR = 4.5
export const VISION_CD = 6.0

export const CHANT_DUR = 4.0
export const CHANT_CD = 7.5

export function mulberry(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const solid = (x, y, w, h, kind = 'block') => ({ x, y, w, h, kind, glyphs: [] })

export function decorateSolids(solids, seed = 7) {
  const rnd = mulberry(seed)
  for (const s of solids) {
    s.glyphs = []
    if (s.kind !== 'block') continue
    if (s.y === G && s.w >= 200) {
      for (let x = s.x + 30; x < s.x + s.w - 20; x += 44) {
        s.glyphs.push({ x, y: s.y + 58, t: Math.floor(rnd() * 7), s: 22 })
      }
    } else if (s.h >= 100) {
      for (let y = s.y + 34; y < s.y + s.h - 14; y += 36) {
        for (let x = s.x + 26; x < s.x + s.w - 16; x += 40) {
          s.glyphs.push({ x, y, t: Math.floor(rnd() * 7), s: 20 })
        }
      }
    }
  }
  return solids
}

export function generateWallGlyphs(xStart, xEnd, seed = 21) {
  const rnd = mulberry(seed)
  const out = []
  for (const row of [150, 190, 340]) {
    for (let x = xStart; x < xEnd; x += 34) {
      out.push({ x, y: row, t: Math.floor(rnd() * 7), s: 18 })
    }
  }
  return out
}

export const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
export const approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t))
