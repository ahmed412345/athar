'use client'

/* ═══════════════════════════════════════════════════════════════════════
   أثري — نماذج القطع ثلاثية الأبعاد (إجرائية بالكامل، بلا ملفات خارجية)
   + عارض القطعة ثلاثي الأبعاد داخل نافذة التفاصيل.

   - كل نموذج مبني بالكود: منحنيات ناعمة (Spline Lathe)، رؤوس منحوتة بإزاحة
     الرؤوس، خامات PBR (فضة/ذهب/خزف مزجّج/مخمل/جرانيت/حجر جيري ملوّن/عاج)
     وقوامات مرسومة إجرائيًا على Canvas (ألوان + نتوءات).
   - الهندسة والخامات والقوامات مخزّنة مؤقتًا (cache) فتُبنى مرة واحدة فقط.
   - العارض لا يُنشئ سياق WebGL ثانيًا: يرسم القطعة داخل نفس Canvas اللعبة
     في مشهد مستقل (createPortal) بكاميرا خاصة تتمركز على مساحة العرض في النافذة.
   ═══════════════════════════════════════════════════════════════════════ */

import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { rng, hash, glyph, getTex } from './lib3d'

/* ───────────────────────── CACHES ───────────────────────── */

const GEO = new Map()
const MAT = new Map()
const TX = new Map()
const G = (key, fn) => { if (!GEO.has(key)) GEO.set(key, fn()); return GEO.get(key) }
const M = (key, fn) => { if (!MAT.has(key)) MAT.set(key, fn()); return MAT.get(key) }

const V3 = (x, y, z) => new THREE.Vector3(x, y, z)
const UP = V3(0, 1, 0)
const clamp = THREE.MathUtils.clamp
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

/* ───────────────────────── NOISE + CANVAS TEXTURES ───────────────────────── */

function makeFbm(r, base = 8, oct = 5) {
  const layers = []
  for (let o = 0; o < oct; o++) {
    const n = base << o
    const a = new Float32Array(n * n)
    for (let i = 0; i < a.length; i++) a[i] = r()
    layers.push({ n, a })
  }
  return (u, v) => {
    let sum = 0, amp = 1, norm = 0
    for (const { n, a } of layers) {
      const x = u * n, y = v * n
      const xi = Math.floor(x), yi = Math.floor(y)
      const fx = x - xi, fy = y - yi
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy)
      const i0 = ((xi % n) + n) % n, i1 = (i0 + 1) % n, j0 = ((yi % n) + n) % n, j1 = (j0 + 1) % n
      const top = a[j0 * n + i0] * (1 - sx) + a[j0 * n + i1] * sx
      const bot = a[j1 * n + i0] * (1 - sx) + a[j1 * n + i1] * sx
      sum += amp * (top * (1 - sy) + bot * sy)
      norm += amp
      amp *= 0.5
    }
    return sum / norm
  }
}

function pixels(g, w, h, fn) {
  const img = g.createImageData(w, h)
  const d = img.data
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = fn(x / w, y / h)
    const i = (y * w + x) * 4
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255
  }
  g.putImageData(img, 0, 0)
}

function ctex(key, w, h, paint, { repeat = [1, 1], srgb = true } = {}) {
  if (TX.has(key)) return TX.get(key)
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d')
  paint(g, w, h, rng(hash(key)))
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(repeat[0], repeat[1])
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  TX.set(key, t)
  return t
}

const mix = (a, b, t) => a + (b - a) * t
const mixC = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]

/* حجر عام: لون + خريطة نتوءات من نفس الضجيج */
function stoneTex(key, colA, colB, { base = 6, grain = 0.25, pits = 0.0, size = 512 } = {}) {
  const A = hex(colA), B = hex(colB)
  const paint = (bump) => (g, w, h, r) => {
    const f = makeFbm(rng(hash(key)), base, 6)
    const fine = makeFbm(rng(hash(key + 'f')), 64, 2)
    pixels(g, w, h, (u, v) => {
      const n = f(u, v), m = fine(u, v)
      let t = clamp((n - 0.3) * 2.2 + (m - 0.5) * grain, 0, 1)
      if (bump) { const b = 255 * clamp(0.5 + (n - 0.5) * 0.9 + (m - 0.5) * 0.8, 0, 1); return [b, b, b] }
      return mixC(A, B, t)
    })
    if (pits > 0) {
      const rr = rng(hash(key + 'p'))
      for (let i = 0; i < 900 * pits; i++) {
        const x = rr() * w, y = rr() * h, s = 0.6 + rr() * 1.8
        g.fillStyle = bump ? 'rgba(0,0,0,0.6)' : 'rgba(60,45,30,0.35)'
        g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill()
      }
    }
  }
  return {
    map: ctex(key, size, size, paint(false)),
    bump: ctex(key + '-bump', size, size, paint(true), { srgb: false }),
  }
}

/* جرانيت أحمر أسواني: فلسبار وردي + بلورات بيوتيت سوداء + كوارتز رمادي */
function graniteTex() {
  const paint = (bump) => (g, w, h, r) => {
    const f = makeFbm(rng(77), 10, 4)
    pixels(g, w, h, (u, v) => {
      const n = f(u, v)
      if (bump) { const b = 140 + n * 40; return [b, b, b] }
      return mixC([150, 74, 62], [196, 118, 98], n)
    })
    const rr = rng(78)
    const blob = (n, cols, smin, smax, a) => {
      for (let i = 0; i < n; i++) {
        const x = rr() * w, y = rr() * h, s = smin + rr() * (smax - smin)
        g.fillStyle = bump ? (a < 0.5 ? '#303030' : '#d0d0d0') : cols[Math.floor(rr() * cols.length)]
        g.beginPath()
        const k = 5 + Math.floor(rr() * 3)
        for (let j = 0; j < k; j++) {
          const an = (j / k) * Math.PI * 2 + rr() * 0.6, rad = s * (0.6 + rr() * 0.6)
          const px = x + Math.cos(an) * rad, py = y + Math.sin(an) * rad
          if (j === 0) g.moveTo(px, py); else g.lineTo(px, py)
        }
        g.closePath(); g.fill()
      }
    }
    blob(5200, ['#d99a86', '#c98472', '#e3ab95', '#b8705e'], 1.2, 3.5, 1)
    blob(2600, ['#8e8a86', '#a6a29c', '#bdb8b0'], 1, 2.6, 1)
    blob(3800, ['#1a1412', '#2a201c', '#0e0b0a'], 0.6, 2, 0)
  }
  return { map: ctex('granite2', 512, 512, paint(false), { repeat: [2, 2] }), bump: ctex('granite2-bump', 512, 512, paint(true), { srgb: false, repeat: [2, 2] }) }
}

/* عاج: لون كريمي دافئ + عروق طولية + شروخ دقيقة */
function ivoryTex() {
  const paint = (bump) => (g, w, h, r) => {
    const f = makeFbm(rng(91), 4, 5)
    pixels(g, w, h, (u, v) => {
      const n = f(u * 0.3, v * 3)
      const streak = 0.5 + 0.5 * Math.sin(v * 90 + n * 14)
      if (bump) { const b = 128 + (streak - 0.5) * 40; return [b, b, b] }
      return mixC([228, 208, 168], [242, 228, 196], clamp(n * 0.8 + streak * 0.3, 0, 1))
    })
    const rr = rng(92)
    g.strokeStyle = bump ? 'rgba(0,0,0,0.8)' : 'rgba(120,90,50,0.45)'
    g.lineWidth = 1
    for (let i = 0; i < 26; i++) {
      let x = rr() * w, y = rr() * h, a = rr() * Math.PI * 2
      g.beginPath(); g.moveTo(x, y)
      for (let k = 0; k < 10; k++) { a += (rr() - 0.5) * 0.9; x += Math.cos(a) * 7; y += Math.sin(a) * 7; g.lineTo(x, y) }
      g.stroke()
    }
  }
  return { map: ctex('ivory2', 512, 512, paint(false)), bump: ctex('ivory2-bump', 512, 512, paint(true), { srgb: false }) }
}

/* معدن مصقول مع خدوش دقيقة دائرية (للفضة والذهب) */
function brushedTex() {
  return ctex('brushed', 512, 512, (g, w, h, r) => {
    const f = makeFbm(r, 8, 4)
    pixels(g, w, h, (u, v) => { const b = 120 + (f(u, v) - 0.5) * 70 + (r() - 0.5) * 30; return [b, b, b] })
    g.strokeStyle = 'rgba(255,255,255,0.12)'
    for (let i = 0; i < 400; i++) { g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 8); g.stroke() }
  }, { srgb: false })
}

/* زخرفة أرابيسك نافرة (ريبوسيه) للفضة: خريطة لون بتأكسد في الغائر + نتوءات */
function arabesqueTex() {
  const draw = (g, w, h, bump) => {
    g.fillStyle = bump ? '#3a3a3a' : '#a7abb3'
    g.fillRect(0, 0, w, h)
    const ink = bump ? '#e8e8e8' : '#eef0f4'
    g.strokeStyle = ink; g.fillStyle = ink
    g.lineCap = 'round'
    const cell = w / 4
    for (let cy = 0; cy < 4; cy++) for (let cx = 0; cx < 4; cx++) {
      const x0 = cx * cell + cell / 2, y0 = cy * cell + cell / 2
      g.lineWidth = cell * 0.05
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2
        g.beginPath()
        g.moveTo(x0, y0)
        g.bezierCurveTo(x0 + Math.cos(a) * cell * 0.5, y0 + Math.sin(a) * cell * 0.1, x0 + Math.cos(a + 0.8) * cell * 0.45, y0 + Math.sin(a + 0.8) * cell * 0.45, x0 + Math.cos(a + 0.4) * cell * 0.25, y0 + Math.sin(a + 0.4) * cell * 0.25)
        g.stroke()
        g.beginPath()
        g.ellipse(x0 + Math.cos(a + 0.4) * cell * 0.36, y0 + Math.sin(a + 0.4) * cell * 0.36, cell * 0.08, cell * 0.035, a + 0.4, 0, Math.PI * 2)
        g.fill()
      }
      g.beginPath(); g.arc(x0, y0, cell * 0.07, 0, Math.PI * 2); g.fill()
      g.lineWidth = cell * 0.025
      g.beginPath(); g.arc(x0, y0, cell * 0.48, 0, Math.PI * 2); g.stroke()
    }
    if (!bump) {
      g.globalAlpha = 0.25; g.fillStyle = '#2b2620'
      const r = rng(5)
      for (let i = 0; i < 300; i++) { g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 6, 0, Math.PI * 2); g.fill() }
      g.globalAlpha = 1
    }
  }
  return {
    map: ctex('arab', 512, 512, (g, w, h) => draw(g, w, h, false)),
    bump: ctex('arab-bump', 512, 512, (g, w, h) => { draw(g, w, h, true); g.filter = 'blur(2px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none' }, { srgb: false }),
  }
}

/* نسيج (حرير/صوف): خيوط متقاطعة دقيقة للنتوءات */
function weaveBump(key, n = 160) {
  return ctex(key, 256, 256, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h)
    const s = w / n * 2
    for (let i = 0; i < n; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)'
      g.fillRect(i * s, 0, s * 0.5, h)
      g.fillRect(0, i * s + s * 0.5, w, s * 0.5)
    }
  }, { srgb: false, repeat: [6, 6] })
}

/* نقش هيروغليفي محفور (للقواعد والكتف) */
function inscriptionTex(key, cols, rows, ink, bg) {
  return ctex(key, 512, Math.round((512 * rows) / cols), (g, w, h, r) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h)
    g.strokeStyle = ink; g.lineCap = 'round'
    const cw = w / cols, rh = h / rows
    g.lineWidth = cw * 0.07
    for (let c = 0; c < cols; c++) for (let row = 0; row < rows; row++) glyph(g, c * cw + cw / 2, row * rh + rh / 2, Math.min(cw, rh) * 0.9, Math.floor(r() * 8))
  })
}

/* ───────────────────────── MATERIALS ───────────────────────── */

const MATS = {
  limestone: () => M('limestone', () => { const t = stoneTex('lime2', '#cdbb93', '#e6d9b8', { pits: 0.3 }); return new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 0.8, roughness: 0.88 }) }),
  limestoneWorn: () => M('limestoneWorn', () => { const t = stoneTex('lime3', '#bba77f', '#ddcfaa', { pits: 0.5, base: 5 }); return new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 1.1, roughness: 0.92 }) }),
  paintSkin: () => M('paintSkin', () => { const t = stoneTex('skin2', '#7d3b22', '#a35634', { pits: 0.15, grain: 0.4 }); return new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 0.7, roughness: 0.62 }) }),
  paintWhite: () => M('paintWhite', () => { const t = stoneTex('kilt2', '#d9d2c0', '#f2ede0', { pits: 0.15 }); return new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 0.6, roughness: 0.8 }) }),
  paintBlack: () => M('paintBlack', () => { const t = stoneTex('hair2', '#0e0c0a', '#2a2420', { pits: 0.3 }); return new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 0.8, roughness: 0.55 }) }),
  granite: () => M('granite', () => { const t = graniteTex(); return new THREE.MeshPhysicalMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 0.5, roughness: 0.32, clearcoat: 0.35, clearcoatRoughness: 0.35 }) }),
  schist: () => M('schist', () => { const t = stoneTex('schist2', '#2f3a2c', '#55634a', { base: 5, grain: 0.5 }); return new THREE.MeshPhysicalMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 0.5, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 }) }),
  ivory: () => M('ivory', () => { const t = ivoryTex(); return new THREE.MeshPhysicalMaterial({ map: t.map, color: '#e9cf9c', bumpMap: t.bump, bumpScale: 0.8, roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.4, sheen: 0.4, sheenColor: new THREE.Color('#fff1d6') }) }),
  silver: () => M('silver', () => new THREE.MeshStandardMaterial({ color: '#eef1f6', metalness: 1, roughness: 0.24, roughnessMap: brushedTex(), envMapIntensity: 1.6 })),
  silverRelief: () => M('silverRelief', () => { const t = arabesqueTex(); return new THREE.MeshStandardMaterial({ color: '#ffffff', map: t.map, bumpMap: t.bump, bumpScale: 3, metalness: 1, roughness: 0.3, envMapIntensity: 1.6 }) }),
  gold: () => M('gold', () => new THREE.MeshStandardMaterial({ color: '#e5b450', metalness: 1, roughness: 0.24, roughnessMap: brushedTex(), envMapIntensity: 1.4 })),
  goldDark: () => M('goldDark', () => new THREE.MeshStandardMaterial({ color: '#b8862e', metalness: 1, roughness: 0.35 })),
  copper: () => M('copper', () => new THREE.MeshStandardMaterial({ color: '#a8603a', metalness: 0.9, roughness: 0.38 })),
  bronze: () => M('bronze2', () => new THREE.MeshStandardMaterial({ color: '#6e5133', metalness: 0.9, roughness: 0.42 })),
  steelBlack: () => M('steelBlack', () => new THREE.MeshStandardMaterial({ color: '#141414', metalness: 0.6, roughness: 0.35 })),
  eyeWhite: () => M('eyeWhite', () => new THREE.MeshPhysicalMaterial({ color: '#f2efe6', roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 })),
  eyePupil: () => M('eyePupil', () => new THREE.MeshPhysicalMaterial({ color: '#0b0a0a', roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02 })),
  socket: () => M('socket', () => new THREE.MeshStandardMaterial({ color: '#2a2016', roughness: 1 })),
  velvetRed: () => M('velvetRed', () => new THREE.MeshPhysicalMaterial({ color: '#5e0c16', roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#ff7a7a'), sheenRoughness: 0.45, bumpMap: weaveBump('velvetB', 220), bumpScale: 0.3 })),
  velvetBlue: () => M('velvetBlue', () => new THREE.MeshPhysicalMaterial({ color: '#0e1b36', roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#7f9cff'), sheenRoughness: 0.45, bumpMap: weaveBump('velvetB', 220), bumpScale: 0.3 })),
  velvetGreen: () => M('velvetGreen', () => new THREE.MeshPhysicalMaterial({ color: '#0d2a20', roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#7fe0b5'), sheenRoughness: 0.45, bumpMap: weaveBump('velvetB', 220), bumpScale: 0.3 })),
  silkIvory: () => M('silkIvory', () => new THREE.MeshPhysicalMaterial({ color: '#efe3c8', roughness: 0.55, sheen: 1, sheenColor: new THREE.Color('#fff4dc'), sheenRoughness: 0.3, bumpMap: weaveBump('silkB', 200), bumpScale: 0.15 })),
  silkGold: () => M('silkGold', () => new THREE.MeshPhysicalMaterial({ color: '#c99a3e', roughness: 0.5, sheen: 1, sheenColor: new THREE.Color('#ffe2a0'), sheenRoughness: 0.3, bumpMap: weaveBump('silkB', 200), bumpScale: 0.15 })),
  wood: () => M('wood2', () => new THREE.MeshPhysicalMaterial({ color: '#7a4a2a', map: getTex('wood'), roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.2 })),
  woodDark: () => M('woodDark2', () => new THREE.MeshPhysicalMaterial({ color: '#4a2c18', map: getTex('wood'), roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.25 })),
  glass: () => M('glass', () => new THREE.MeshPhysicalMaterial({ color: '#dff5f2', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.12, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide })),
  plinth: () => M('plinth', () => new THREE.MeshStandardMaterial({ color: '#1b1d1c', roughness: 0.55, metalness: 0.15 })),
  plaque: () => M('plaque', () => new THREE.MeshStandardMaterial({ color: '#c9a560', metalness: 1, roughness: 0.3 })),
}

/* ───────────────────────── GEOMETRY TOOLKIT ───────────────────────── */

/* منحنى ناعم (Catmull-Rom) يمر بالنقاط ثم يدور حول المحور Y */
function lathe(key, pts, { seg = 64, n = 96, sx = 1, sz = 1, fn } = {}) {
  return G(key, () => {
    const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(Math.max(x, 0.0005), y)))
    const g = new THREE.LatheGeometry(curve.getPoints(n), seg)
    if (fn) {
      const p = g.attributes.position, uv = g.attributes.uv, v = new THREE.Vector3()
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v, uv.getX(i), uv.getY(i)); p.setXYZ(i, v.x, v.y, v.z) }
    }
    if (sx !== 1 || sz !== 1) g.scale(sx, 1, sz)
    g.computeVertexNormals()
    return g
  })
}

/* طرف عضوي مستدق (كبسولة) من 0 إلى len على +Y مع انتفاخ عضلي اختياري */
function limbGeo(len, rA, rB, bulge = 0.08, bulgeAt = 0.4) {
  const key = `limb${len.toFixed(3)}|${rA.toFixed(3)}|${rB.toFixed(3)}|${bulge}|${bulgeAt}`
  return G(key, () => {
    const pts = [[0, -rA * 0.98], [rA * 0.62, -rA * 0.78], [rA * 0.96, -rA * 0.2]]
    for (let i = 0; i <= 8; i++) {
      const t = i / 8
      const b = 1 + bulge * Math.exp(-(((t - bulgeAt) / 0.28) ** 2))
      pts.push([mix(rA, rB, t) * b, t * len])
    }
    pts.push([rB * 0.96, len + rB * 0.2], [rB * 0.62, len + rB * 0.78], [0, len + rB * 0.98])
    const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(Math.max(x, 0.0005), y)))
    const g = new THREE.LatheGeometry(curve.getPoints(48), 24)
    g.computeVertexNormals()
    return g
  })
}

const _q = new THREE.Quaternion()
/* طرف يمتد بين نقطتين a → b */
function Seg({ a, b, rA, rB, bulge, bulgeAt, material, flat }) {
  const A = V3(...a), B = V3(...b)
  const d = B.clone().sub(A)
  const len = d.length()
  const q = _q.clone().setFromUnitVectors(UP, d.normalize())
  return <mesh position={A} quaternion={q} geometry={limbGeo(len, rA, rB ?? rA, bulge, bulgeAt)} material={material} scale={flat ? [flat, 1, 1] : undefined} />
}

/* مكعب بحواف مستديرة */
const rbox = (w, h, d, r = 0.01, s = 3) => G(`rb${w}|${h}|${d}|${r}|${s}`, () => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01)))
function RBox({ size, r, material, ...p }) {
  return <mesh geometry={rbox(size[0], size[1], size[2], r)} material={material} {...p} />
}

/* إزاحة رؤوس أي هندسة بدالة */
function displace(g, fn) {
  const p = g.attributes.position, v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z) }
  g.computeVertexNormals()
  return g
}

/* ───────────────────────── SCULPTED HEAD ───────────────────────── */
/* رأس منحوت: كرة عالية الدقة تُزاح رؤوسها لتكوين الجبهة والأنف والوجنتين
   والشفتين والذقن ومحاجر العينين — نصف القطر 1 ثم يُحجَّم. */

function headGeo(style = 'egypt') {
  return G(`head-${style}`, () => {
    const g = new THREE.SphereGeometry(1, 96, 72)
    return displace(g, (v) => {
      const x = v.x, y = v.y, z = v.z
      const gs = (cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2))
      const front = smooth(0.15, 0.75, z)
      let X = x * 0.78, Y = y * 1.0, Z = z * 0.9
      if (y < 0) { const t = -y; X *= 1 - 0.2 * t * t; Z *= 1 - 0.04 * t }
      if (z < 0) { Z *= 1.1; Y += -z * 0.04 }
      Z -= 0.12 * front * Math.exp(-((x / 0.7) ** 2))
      let d = 0
      // جبهة وحاجبان
      d += 0.05 * gs(0, 0.28, 0.55, 0.1) * front
      // محجرا العينين
      d -= 0.085 * (gs(-0.3, 0.12, 0.17, 0.1) + gs(0.3, 0.12, 0.17, 0.1)) * front
      // وجنتان
      d += 0.05 * (gs(-0.46, -0.08, 0.16, 0.16) + gs(0.46, -0.08, 0.16, 0.16)) * front
      // الأنف: جسر رفيع يتسع ويبرز نحو الطرف
      const ny = clamp((0.16 - y) / 0.48, 0, 1)
      const nTip = y < -0.3 ? Math.exp(-(((y + 0.3) / 0.06) ** 2)) : 1
      const nW = 0.055 + 0.07 * ny
      d += (0.03 + 0.2 * ny * ny) * Math.exp(-((x / nW) ** 2)) * (y < 0.2 ? 1 : Math.exp(-(((y - 0.2) / 0.05) ** 2))) * nTip * front
      // جناحا الأنف
      d += 0.04 * (gs(-0.1, -0.33, 0.05, 0.04) + gs(0.1, -0.33, 0.05, 0.04)) * front
      // الشفتان والفاصل بينهما
      d += 0.055 * gs(0, -0.5, 0.2, 0.045) * front
      d += 0.06 * gs(0, -0.6, 0.18, 0.05) * front
      d -= 0.03 * gs(0, -0.555, 0.2, 0.012) * front
      // الذقن
      d += 0.07 * gs(0, -0.82, 0.18, 0.1) * front
      const nl = Math.hypot(x, y, z) || 1
      v.set(X + (x / nl) * d, Y + (y / nl) * d, Z + (z / nl) * d)
    })
  })
}

const earGeo = () => G('ear', () => { const g = new THREE.SphereGeometry(1, 16, 12); g.scale(0.07, 0.22, 0.13); return g })

/* عين مطعّمة: بياض كالسيت + حدقة بلور صخري + إطار نحاسي (أو محجر فارغ) */
function Eye({ s, inlay = true, empty = false }) {
  if (empty) return (
    <mesh scale={[s * 0.2, s * 0.09, s * 0.06]} material={MATS.socket()}>
      <sphereGeometry args={[1, 16, 10]} />
    </mesh>
  )
  return (
    <group>
      <mesh scale={[s * 0.17, s * 0.075, s * 0.06]} material={inlay ? MATS.eyeWhite() : undefined}>
        <sphereGeometry args={[1, 20, 12]} />
      </mesh>
      {inlay && (
        <>
          <mesh position={[0, 0, s * 0.045]} scale={[s * 0.06, s * 0.06, s * 0.03]} material={MATS.eyePupil()}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
          <mesh scale={[1.12, 1.35, 1]} material={MATS.copper()}>
            <torusGeometry args={[s * 0.155, s * 0.016, 6, 32]} />
          </mesh>
        </>
      )}
    </group>
  )
}

function Head({ r, skin, eyes = 'inlay', ears = true }) {
  return (
    <group scale={r}>
      <mesh geometry={headGeo()} material={skin} />
      {ears && [-1, 1].map((sd) => <mesh key={sd} geometry={earGeo()} material={skin} position={[sd * 0.76, 0.02, -0.08]} rotation={[0, sd * 0.35, 0]} />)}
      {eyes !== 'carved' && [-1, 1].map((sd) => (
        <group key={sd} position={[sd * 0.29, 0.11, 0.69]} rotation={[0, sd * 0.36, 0]}>
          <Eye s={0.78} inlay={eyes === 'inlay'} empty={eyes === 'empty'} />
        </group>
      ))}
    </group>
  )
}

/* ───────────────────────── HEADDRESSES ───────────────────────── */

/* شعر مستعار قصير مستدير (يغطي أعلى الرأس وخلفه) */
function capWigGeo(depth = 0.07, long = false) {
  return G(`capwig${depth}${long}`, () => {
    const g = new THREE.SphereGeometry(1, 72, 48, 0, Math.PI * 2, 0, Math.PI)
    const front = 0.33 * Math.PI, back = (long ? 0.7 : 0.6) * Math.PI, sides = (long ? 0.62 : 0.5) * Math.PI
    return displace(g, (v) => {
      const th = Math.acos(clamp(v.y, -1, 1)) / Math.PI
      const az = Math.atan2(v.x, v.z)
      const c = Math.cos(az)
      const lim = c > 0 ? mix(sides, front, c * c) : mix(sides, back, c * c)
      const nt = th * lim
      let r = 1 + depth
      if (long) r += 0.1 * smooth(0.45 * Math.PI, 0.7 * Math.PI, nt)
      const ry = Math.cos(nt), rr = Math.sin(nt)
      v.set(rr * Math.sin(az) * r * 0.82, ry * r, rr * Math.cos(az) * r * (c < 0 ? 1.1 : 0.94))
    })
  })
}

/* نمس: غطاء رأس مخطط بأجنحة جانبية ولسانين على الصدر */
function nemesTex() {
  return ctex('nemes2', 512, 512, (g, w, h) => {
    const n = 22
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#d9c79c' : '#c7b386'; g.fillRect(0, (i * h) / n, w, h / n + 1) }
    g.fillStyle = 'rgba(0,0,0,0.25)'
    for (let i = 0; i < n; i++) g.fillRect(0, (i * h) / n, w, 2)
  })
}

function nemesGeo() {
  return G('nemes', () => {
    // غطاء علوي مغلق حتى خط الجبهة
    const cap = new THREE.SphereGeometry(1, 72, 40, 0, Math.PI * 2, 0, Math.PI)
    displace(cap, (v) => {
      const th = Math.acos(clamp(v.y, -1, 1)) / Math.PI
      const az = Math.atan2(v.x, v.z), c = Math.cos(az)
      const lim = (c > 0 ? mix(0.42, 0.3, c * c) : 0.42) * Math.PI
      const nt = th * lim
      v.set(Math.sin(nt) * Math.sin(az) * 0.9, Math.cos(nt), Math.sin(nt) * Math.cos(az) * (c < 0 ? 1.12 : 0.98))
      v.multiplyScalar(1.1)
    })
    // الجناحان: قماش ينسدل من الصدغين ويتسع حتى الكتفين (مفتوح من الأمام للوجه)
    const prof = [[1.0, 0.42], [1.02, 0.2], [1.12, -0.15], [1.32, -0.55], [1.5, -0.95], [1.55, -1.12]]
    const curve = new THREE.SplineCurve(prof.map(([x, y]) => new THREE.Vector2(x, y)))
    const wings = new THREE.LatheGeometry(curve.getPoints(40), 64, 0.95, Math.PI * 2 - 1.9)
    displace(wings, (v) => { const back = v.z < 0; v.x *= 0.9; v.z *= back ? 0.75 : 0.62 })
    const m = mergeGeometries([cap.toNonIndexed(), wings.toNonIndexed()])
    m.computeVertexNormals()
    return m
  })
}

function Nemes({ mat }) {
  return (
    <group>
      <mesh geometry={nemesGeo()} material={mat} />
      {/* الشريط فوق الجبهة */}
      <mesh position={[0, 0.34, 0.02]} rotation={[Math.PI / 2 - 0.22, 0, 0]} scale={[0.9, 1.02, 1]} material={mat}>
        <torusGeometry args={[1.05, 0.04, 8, 64]} />
      </mesh>
      {/* اللسانان الأماميان على الصدر */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.82, -0.5, 0.3]} rotation={[0.1, s * -0.3, s * 0.04]}>
          <RBox size={[0.34, 1.3, 0.08]} r={0.035} material={mat} position={[0, -0.55, 0]} />
        </group>
      ))}
      {/* الضفيرة الخلفية */}
      <RBox size={[0.5, 1.2, 0.14]} r={0.06} material={mat} position={[0, -1.25, -0.82]} rotation={[-0.08, 0, 0]} />
      {/* الصل المقدس (الكوبرا) على الجبهة */}
      <group position={[0, 0.5, 1.0]} rotation={[0.25, 0, 0]}>
        <mesh scale={[0.08, 0.16, 0.05]} material={mat}><sphereGeometry args={[1, 16, 12]} /></mesh>
        <mesh position={[0, 0.16, 0.02]} scale={[0.055, 0.055, 0.055]} material={mat}><sphereGeometry args={[1, 12, 10]} /></mesh>
      </group>
    </group>
  )
}

/* التاج الأحمر (دشرت) بظهره المرتفع ولفافته الحلزونية */
function RedCrown({ mat }) {
  const curl = G('redcrownCurl3', () => {
    const pts = []
    for (let i = 0; i <= 60; i++) {
      const t = i / 60
      if (t < 0.65) { const k = t / 0.65; pts.push(V3(0, mix(1.85, 1.3, k), mix(-0.62, 0.62, k))) }
      else { const k = (t - 0.65) / 0.35, a = k * Math.PI * 1.8, r = 0.2 * (1 - k * 0.55); pts.push(V3(0, 1.3 + 0.2 - Math.cos(a) * r - 0.2 + 0.2 * (1 - Math.cos(a)) * 0, 0.62 + Math.sin(a) * r)) }
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.045, 8, false)
  })
  return (
    <group>
      <mesh geometry={lathe('deshretCap2', [[1.0, 0.12], [1.01, 0.5], [0.97, 0.95], [0.9, 1.12], [0, 1.14]], { seg: 56, sx: 0.86, sz: 1.0 })} material={mat} />
      <RBox size={[1.45, 1.6, 0.36]} r={0.1} material={mat} position={[0, 1.15, -0.78]} rotation={[-0.06, 0, 0]} />
      <mesh geometry={curl} material={mat} />
    </group>
  )
}

/* ───────────────────────── BODIES ───────────────────────── */

/* جذع مصري: كتفان عريضان، خصر نحيف، صدر بارز — مقطع إهليلجي */
function torsoGeo(belly = 0) {
  return G(`torso${belly}`, () => {
    const pts = [[0.8, 0], [0.73, 0.14], [0.68 + belly * 0.12, 0.3], [0.74, 0.48], [0.88, 0.66], [0.94, 0.8], [0.84, 0.92], [0.55, 0.99], [0.3, 1.02]]
    const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)))
    const g = new THREE.LatheGeometry(curve.getPoints(64), 56)
    displace(g, (v) => {
      const front = v.z > 0
      v.y -= 0.22 * smooth(0.72, 1.0, v.y) * v.x * v.x
      v.z *= front ? 0.6 : 0.52
      // عضلات الصدر
      if (front) v.z += 0.03 * Math.exp(-(((v.y - 0.72) / 0.12) ** 2)) * Math.exp(-(((Math.abs(v.x) - 0.36) / 0.34) ** 2))
      // البطن
      if (front && belly) v.z += belly * 0.16 * Math.exp(-(((v.y - 0.25) / 0.16) ** 2)) * Math.exp(-((v.x / 0.5) ** 2))
    })
    return g
  })
}

/* يد مبسوطة على الفخذ */
function FlatHand({ pos, rot, s, mat }) {
  return (
    <group position={pos} rotation={rot} scale={s}>
      <RBox size={[0.42, 0.16, 0.6]} r={0.07} material={mat} />
      {[-0.15, -0.05, 0.05, 0.15].map((x, i) => (
        <mesh key={i} position={[x, -0.01, 0.38]} rotation={[Math.PI / 2, 0, 0]} geometry={limbGeo(0.26 - Math.abs(x) * 0.3, 0.045, 0.038, 0)} material={mat} />
      ))}
      <mesh position={[-0.24, 0, 0.05]} rotation={[Math.PI / 2, 0, 0.5]} geometry={limbGeo(0.28, 0.06, 0.045, 0)} material={mat} />
    </group>
  )
}

function Fist({ pos, rot, s, mat }) {
  return (
    <group position={pos} rotation={rot} scale={s}>
      <RBox size={[0.45, 0.4, 0.4]} r={0.12} material={mat} />
      <mesh position={[0.18, 0.12, 0.12]} rotation={[0, 0, -0.6]} geometry={limbGeo(0.22, 0.07, 0.06, 0)} material={mat} />
    </group>
  )
}

function Foot({ pos, s, mat, rot }) {
  return (
    <group position={pos} scale={s} rotation={rot}>
      <mesh geometry={G('footG', () => { const g = new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(0.32, 0.36, 1); g.translate(0, 0, 0.25); return g })} material={mat} />
    </group>
  )
}

/* ───────────────────────── MUSEUM FURNITURE ───────────────────────── */

function Plaque({ pos, w = 0.22, rot = [-0.5, 0, 0] }) {
  return (
    <group position={pos} rotation={rot}>
      <RBox size={[w, 0.07, 0.008]} r={0.003} material={MATS.plaque()} />
      <mesh position={[0, 0, 0.0045]} material={M('plaqueText', () => new THREE.MeshStandardMaterial({ map: ctex('plaqueTex', 256, 80, (g, w2, h2) => { g.fillStyle = '#c9a560'; g.fillRect(0, 0, w2, h2); g.fillStyle = '#3a2a10'; for (let i = 0; i < 4; i++) g.fillRect(24, 16 + i * 14, i === 0 ? 150 : 200 - i * 20, 5) }), metalness: 0.8, roughness: 0.35 }))}>
        <planeGeometry args={[w * 0.96, 0.066]} />
      </mesh>
    </group>
  )
}

/* واجهة عرض زجاجية بإطار برونزي */
function Vitrine({ w, h, d, y0 = 0 }) {
  const t = 0.012
  return (
    <group position={[0, y0, 0]}>
      <mesh position={[0, h / 2, 0]} material={MATS.glass()} renderOrder={10}>
        <boxGeometry args={[w, h, d]} />
      </mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => (
        <mesh key={`${sx}${sz}`} position={[(sx * w) / 2, h / 2, (sz * d) / 2]} material={MATS.bronze()}>
          <boxGeometry args={[t, h, t]} />
        </mesh>
      ))}
      {[0, h].map((y) => (
        <group key={y}>
          <mesh position={[0, y, d / 2]} material={MATS.bronze()}><boxGeometry args={[w + t, t, t]} /></mesh>
          <mesh position={[0, y, -d / 2]} material={MATS.bronze()}><boxGeometry args={[w + t, t, t]} /></mesh>
          <mesh position={[w / 2, y, 0]} material={MATS.bronze()}><boxGeometry args={[t, t, d + t]} /></mesh>
          <mesh position={[-w / 2, y, 0]} material={MATS.bronze()}><boxGeometry args={[t, t, d + t]} /></mesh>
        </group>
      ))}
    </group>
  )
}

/* ═════════════════════════ EGYPTIAN MUSEUM ═════════════════════════ */

/* ── صلاية نعرمر: لوح شست درعيّ بوجهين منقوشين ── */
function paletteShape() {
  const sh = new THREE.Shape()
  sh.moveTo(0, -0.4)
  sh.bezierCurveTo(0.17, -0.4, 0.25, -0.3, 0.255, -0.12)
  sh.bezierCurveTo(0.262, 0.05, 0.27, 0.22, 0.262, 0.32)
  sh.bezierCurveTo(0.258, 0.38, 0.22, 0.405, 0.16, 0.405)
  sh.quadraticCurveTo(0, 0.42, -0.16, 0.405)
  sh.bezierCurveTo(-0.22, 0.405, -0.258, 0.38, -0.262, 0.32)
  sh.bezierCurveTo(-0.27, 0.22, -0.262, 0.05, -0.255, -0.12)
  sh.bezierCurveTo(-0.25, -0.3, -0.17, -0.4, 0, -0.4)
  return sh
}

function boundsUV(g) {
  g.computeBoundingBox()
  const bb = g.boundingBox, sx = bb.max.x - bb.min.x, sy = bb.max.y - bb.min.y
  const uv = g.attributes.uv, p = g.attributes.position
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) - bb.min.x) / sx, (p.getY(i) - bb.min.y) / sy)
  uv.needsUpdate = true
  return g
}


/* نقوش صلاية نعرمر البارزة (مبسّطة): الوجه = السربوبارد حول الحوض + موكب + ثور،
   الظهر = الملك بالتاج الأبيض يضرب أسيرًا + حورس على البردي + أعداء ساقطون */
function narmerTex(side, bump) {
  return ctex(`narmer-${side}-${bump ? 'b' : 'c'}`, 512, 800, (g, w, h, r) => {
    const ground = bump ? '#5a5a5a' : '#3d4a38'
    const relief = bump ? '#e2e2e2' : '#8b9a7e'
    const dark = bump ? '#2a2a2a' : '#26301f'
    g.fillStyle = ground; g.fillRect(0, 0, w, h)
    if (!bump) {
      const f = makeFbm(rng(side === 'front' ? 11 : 12), 6, 5)
      const img = g.getImageData(0, 0, w, h)
      for (let i = 0; i < w * h; i++) { const n = (f((i % w) / w, Math.floor(i / w) / h) - 0.5) * 34; img.data[i * 4] += n; img.data[i * 4 + 1] += n; img.data[i * 4 + 2] += n * 0.8 }
      g.putImageData(img, 0, 0)
    }
    g.fillStyle = relief; g.strokeStyle = relief; g.lineCap = 'round'; g.lineJoin = 'round'
    const P = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h))); g.closePath(); g.fill() }
    const E = (x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x * w, y * h, rx * w, ry * h, rot, 0, Math.PI * 2); g.fill() }
    const L = (pts, lw) => { g.lineWidth = lw * w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h))); g.stroke() }
    const line = (y) => { g.fillStyle = relief; g.fillRect(0.06 * w, y * h, 0.88 * w, 0.008 * h) }
    /* السرخ: واجهة قصر + السمكة القرموط والإزميل */
    const serekh = () => {
      g.fillStyle = relief; g.fillRect(0.4 * w, 0.03 * h, 0.2 * w, 0.11 * h)
      g.fillStyle = dark; g.fillRect(0.415 * w, 0.04 * h, 0.17 * w, 0.055 * h)
      for (let i = 0; i < 5; i++) g.fillRect((0.415 + i * 0.036) * w, 0.1 * h, 0.012 * w, 0.035 * h)
      g.fillStyle = relief; E(0.48, 0.065, 0.04, 0.012); P([[0.52, 0.065], [0.545, 0.05], [0.545, 0.08]]); g.fillRect(0.55 * w, 0.048 * h, 0.012 * w, 0.035 * h)
    }
    /* إنسان مبسّط واقف (x,y = القدمين، s = الارتفاع النسبي) */
    const man = (x, y, s, dir = 1, crown) => {
      g.fillStyle = relief
      E(x, y - s * 0.88, s * 0.06, s * 0.045)
      P([[x - dir * s * 0.07, y - s * 0.8], [x + dir * s * 0.08, y - s * 0.8], [x + dir * s * 0.05, y - s * 0.45], [x - dir * s * 0.04, y - s * 0.45]])
      L([[x, y - s * 0.46], [x - dir * s * 0.08, y]], s * 0.05); L([[x, y - s * 0.46], [x + dir * s * 0.1, y]], s * 0.05)
      if (crown === 'white') P([[x - s * 0.05, y - s * 0.92], [x + s * 0.05, y - s * 0.92], [x + s * 0.035, y - s * 1.12], [x, y - s * 1.18], [x - s * 0.035, y - s * 1.12]])
      if (crown === 'red') { P([[x - s * 0.06, y - s * 0.92], [x + s * 0.05, y - s * 0.92], [x + s * 0.05, y - s * 1.0], [x - s * 0.06, y - s * 1.12], [x - s * 0.06, y - s * 1.0]]) }
    }
    serekh()
    line(0.15)
    if (side === 'front') {
      /* موكب الملك والأعلام والأعداء مقطوعي الرؤوس */
      man(0.2, 0.31, 0.15, 1, 'red')
      for (let i = 0; i < 4; i++) { man(0.36 + i * 0.07, 0.31, 0.09, 1); L([[0.37 + i * 0.07, 0.3 - 0.09], [0.37 + i * 0.07, 0.17]], 0.006); E(0.37 + i * 0.07, 0.175, 0.012, 0.01) }
      for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) E(0.72 + i * 0.055, 0.21 + row * 0.06, 0.012, 0.022, 0.3)
      line(0.33)
      /* السربوباردان: عنقان طويلان يلتفان حول الحوض */
      g.lineWidth = 0.05 * w
      g.beginPath(); g.moveTo(0.14 * w, 0.62 * h); g.bezierCurveTo(0.2 * w, 0.42 * h, 0.62 * w, 0.38 * h, 0.56 * w, 0.44 * h); g.stroke()
      g.beginPath(); g.moveTo(0.86 * w, 0.62 * h); g.bezierCurveTo(0.8 * w, 0.42 * h, 0.38 * w, 0.38 * h, 0.44 * w, 0.44 * h); g.stroke()
      E(0.13, 0.66, 0.075, 0.05, 0.4); E(0.87, 0.66, 0.075, 0.05, -0.4)
      E(0.56, 0.435, 0.03, 0.02); E(0.44, 0.435, 0.03, 0.02)
      man(0.06, 0.72, 0.1, 1); man(0.94, 0.72, 0.1, -1)
      L([[0.08, 0.66], [0.13, 0.64]], 0.004); L([[0.92, 0.66], [0.87, 0.64]], 0.004)
      line(0.75)
      /* الثور يحطم سور مدينة ويطأ عدوًا */
      P([[0.25, 0.8], [0.6, 0.79], [0.66, 0.84], [0.62, 0.9], [0.3, 0.9], [0.22, 0.86]])
      P([[0.6, 0.79], [0.68, 0.76], [0.72, 0.8], [0.66, 0.84]])
      L([[0.69, 0.76], [0.73, 0.72], [0.71, 0.7]], 0.01)
      for (const x of [0.3, 0.38, 0.52, 0.6]) L([[x, 0.89], [x, 0.95]], 0.016)
      g.fillStyle = relief; g.fillRect(0.72 * w, 0.84 * h, 0.16 * w, 0.1 * h)
      g.fillStyle = dark; for (let i = 0; i < 3; i++) g.fillRect((0.74 + i * 0.05) * w, 0.86 * h, 0.02 * w, 0.06 * h)
      g.fillStyle = relief; P([[0.68, 0.95], [0.82, 0.93], [0.84, 0.96], [0.7, 0.97]])
    } else {
      /* الملك بالتاج الأبيض يرفع الصولجان ويمسك أسيرًا راكعًا */
      man(0.36, 0.72, 0.5, 1, 'white')
      L([[0.33, 0.37], [0.2, 0.25]], 0.018)
      E(0.19, 0.235, 0.03, 0.022)
      L([[0.41, 0.42], [0.52, 0.46]], 0.016)
      P([[0.38, 0.6], [0.32, 0.59], [0.31, 0.62], [0.38, 0.62]])
      /* الأسير الراكع */
      E(0.55, 0.44, 0.03, 0.022)
      P([[0.52, 0.47], [0.6, 0.47], [0.62, 0.6], [0.52, 0.6]])
      P([[0.5, 0.6], [0.66, 0.6], [0.66, 0.65], [0.5, 0.65]])
      /* حامل النعل الصغير خلف الملك */
      man(0.12, 0.48, 0.16, 1)
      /* حورس الصقر على أعواد البردي يمسك حبلًا */
      for (let i = 0; i < 6; i++) L([[0.66 + i * 0.03, 0.4], [0.68 + i * 0.025, 0.31]], 0.008)
      P([[0.66, 0.4], [0.84, 0.4], [0.82, 0.43], [0.68, 0.43]])
      E(0.76, 0.24, 0.05, 0.035, -0.3); E(0.8, 0.2, 0.02, 0.016); P([[0.71, 0.26], [0.66, 0.3], [0.7, 0.28]])
      L([[0.72, 0.28], [0.62, 0.36], [0.6, 0.42]], 0.005)
      line(0.75)
      /* عدوان ساقطان */
      for (const [x, d] of [[0.25, 1], [0.66, -1]]) {
        E(x - d * 0.12, 0.86, 0.03, 0.025)
        P([[x - d * 0.09, 0.84], [x + d * 0.12, 0.82], [x + d * 0.14, 0.88], [x - d * 0.09, 0.9]])
        L([[x + d * 0.12, 0.85], [x + d * 0.2, 0.8], [x + d * 0.24, 0.9]], 0.02)
      }
    }
    if (bump) { g.filter = 'blur(3px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none' }
  }, { srgb: !bump })
}

function reliefMats(side) {
  return M(`relief-${side}`, () => new THREE.MeshPhysicalMaterial({ map: narmerTex(side, false), bumpMap: narmerTex(side, true), bumpScale: 5, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.35 }))
}

function NarmerModel() {
  const geos = useMemo(() => {
    const sh = palettShapeCached()
    const slab = G('narmerSlab', () => new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 5, curveSegments: 48 }))
    const face = G('narmerFace', () => boundsUV(new THREE.ShapeGeometry(sh, 48)))
    return { slab, face }
  }, [])
  const tilt = -0.12
  return (
    <group>
      {/* قاعدة متحفية سوداء + لوحة تعريف */}
      <RBox size={[0.62, 0.08, 0.34]} r={0.012} material={MATS.plinth()} position={[0, 0.04, 0]} />
      <Plaque pos={[0, 0.06, 0.175]} w={0.26} rot={[-0.9, 0, 0]} />
      {/* حامل معدني بذراعين ومشابك */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.17, 0.14, -0.04]} material={MATS.steelBlack()}><cylinderGeometry args={[0.008, 0.008, 0.14, 10]} /></mesh>
          <RBox size={[0.04, 0.02, 0.09]} r={0.005} material={MATS.bronze()} position={[s * 0.17, 0.215, -0.02]} />
        </group>
      ))}
      <mesh position={[0, 0.16, -0.08]} rotation={[tilt, 0, 0]} material={MATS.steelBlack()}><boxGeometry args={[0.02, 0.36, 0.012]} /></mesh>
      <group position={[0, 0.62, -0.03]} rotation={[tilt, 0, 0]}>
        <mesh geometry={geos.slab} position={[0, 0, -0.025]} material={MATS.schist()} />
        <mesh geometry={geos.face} position={[0, 0, 0.0375]} material={reliefMats('front')} />
        <mesh geometry={geos.face} position={[0, 0, -0.0375]} rotation={[0, Math.PI, 0]} scale={[-1, 1, 1]} material={reliefMats('back')} />
        {/* حوض طحن الكحل الدائري ورقبتا السربوبارد حوله */}
        <mesh position={[0, 0.07, 0.039]} scale={[1, 1, 0.5]} material={MATS.schist()}>
          <torusGeometry args={[0.062, 0.011, 12, 48]} />
        </mesh>
        <mesh position={[0, 0.07, 0.0385]} material={M('narmerWell', () => new THREE.MeshStandardMaterial({ color: '#243020', roughness: 0.6 }))}>
          <circleGeometry args={[0.058, 40]} />
        </mesh>
        {/* رأسا البقرة (بات) أعلى الوجهين */}
        {[1, -1].map((face) => [-1, 1].map((s) => (
          <group key={`${face}${s}`} position={[s * 0.19, 0.33, face * 0.04]} rotation={[0, face < 0 ? Math.PI : 0, 0]}>
            <mesh scale={[0.042, 0.05, 0.012]} material={MATS.schist()}><sphereGeometry args={[1, 20, 14]} /></mesh>
            <mesh position={[0, 0.035, 0.004]} rotation={[0, 0, Math.PI]} material={MATS.schist()}><torusGeometry args={[0.04, 0.007, 8, 24, Math.PI]} /></mesh>
          </group>
        )))}
      </group>
    </group>
  )
}
let _palette
function palettShapeCached() { return (_palette ||= paletteShape()) }

/* ── ملك جالس على عرش (يُستخدم لخوفو وزوسر) ── */
function SeatedKing({ skin, kilt, crown, nemes, nemesMat, beard, cloak, flail, eyes = 'carved', throne, throneSide, headR = 0.1 }) {
  const body = cloak || skin
  return (
    <group>
      {/* العرش */}
      <RBox size={[0.44, 0.36, 0.44]} r={0.015} material={throne} position={[0, 0.26, -0.04]} />
      {throneSide && (
        <>
          <mesh position={[0.2215, 0.26, -0.04]} rotation={[0, Math.PI / 2, 0]} material={throneSide}><planeGeometry args={[0.38, 0.3]} /></mesh>
          <mesh position={[-0.2215, 0.26, -0.04]} rotation={[0, -Math.PI / 2, 0]} material={throneSide}><planeGeometry args={[0.38, 0.3]} /></mesh>
        </>
      )}
      {/* الفخذان والساقان والقدمان */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Seg a={[s * 0.075, 0.5, -0.08]} b={[s * 0.07, 0.49, 0.24]} rA={0.072} rB={0.054} material={cloak || kilt} bulge={0.06} />
          <mesh position={[s * 0.07, 0.48, 0.25]} material={cloak || skin}><sphereGeometry args={[0.05, 20, 14]} /></mesh>
          <Seg a={[s * 0.07, 0.47, 0.26]} b={[s * 0.068, 0.13, 0.27]} rA={0.046} rB={0.03} material={skin} bulge={0.2} bulgeAt={0.28} />
          <Foot pos={[s * 0.068, 0.08, 0.255]} s={[0.12, 0.1, 0.15]} mat={skin} />
        </group>
      ))}
      {/* النقبة (الشنديت) */}
      {!cloak && <mesh position={[0, 0.5, 0.06]} scale={[0.17, 0.065, 0.2]} material={kilt}><sphereGeometry args={[1, 32, 16]} /></mesh>}
      {!cloak && <mesh position={[0, 0.47, -0.08]} scale={[0.19, 0.11, 0.19]} geometry={lathe('kiltBelt', [[0.85, 0], [0.86, 0.6], [0.8, 1]], { sz: 0.62 })} material={kilt} />}
      {/* الجذع والكتفان */}
      <mesh position={[0, 0.5, -0.08]} scale={[0.18, 0.34, 0.2]} geometry={torsoGeo(0)} material={body} />
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.15, 0.79, -0.085]} scale={[1, 0.9, 0.9]} material={body}><sphereGeometry args={[0.058, 24, 16]} /></mesh>)}
      {/* الذراع اليسرى: الساعد على الفخذ واليد مبسوطة */}
      <Seg a={[-0.165, 0.78, -0.085]} b={[-0.175, 0.58, -0.05]} rA={0.047} rB={0.036} material={body} bulge={0.12} />
      <mesh position={[-0.175, 0.58, -0.05]} material={body}><sphereGeometry args={[0.037, 16, 12]} /></mesh>
      <Seg a={[-0.175, 0.58, -0.05]} b={[-0.08, 0.555, 0.15]} rA={0.036} rB={0.027} material={body} bulge={0.12} />
      <FlatHand pos={[-0.075, 0.555, 0.19]} rot={[0, 0.12, 0]} s={0.1} mat={skin} />
      {/* الذراع اليمنى: مثنية والقبضة على الصدر */}
      <Seg a={[0.165, 0.78, -0.085]} b={[0.17, 0.6, -0.02]} rA={0.047} rB={0.036} material={body} bulge={0.12} />
      <mesh position={[0.17, 0.6, -0.02]} material={body}><sphereGeometry args={[0.037, 16, 12]} /></mesh>
      <Seg a={[0.17, 0.6, -0.02]} b={[0.03, 0.7, 0.05]} rA={0.036} rB={0.028} material={body} bulge={0.1} />
      <Fist pos={[0.02, 0.71, 0.06]} rot={[0, 0, -0.3]} s={0.1} mat={skin} />
      {flail && (
        <group position={[0.01, 0.73, 0.085]} rotation={[0.2, 0, 0.55]}>
          <mesh material={flail}><cylinderGeometry args={[0.008, 0.008, 0.17, 8]} /></mesh>
          {[-1, 0, 1].map((k) => (
            <mesh key={k} position={[-0.035 + k * 0.012, 0.1, -0.01]} rotation={[0, 0, 0.95]} material={flail}><cylinderGeometry args={[0.006, 0.004, 0.11, 6]} /></mesh>
          ))}
        </group>
      )}
      {/* الرقبة والرأس */}
      <mesh position={[0, 0.84, -0.075]} material={skin}><cylinderGeometry args={[0.045, 0.055, 0.1, 24]} /></mesh>
      <group position={[0, 0.84 + headR * 0.95, -0.06]}>
        <Head r={headR} skin={skin} eyes={eyes} ears={!nemes && !crown} />
        {nemes && <group scale={headR}><Nemes mat={nemesMat} /></group>}
        {crown && <group scale={headR}><RedCrown mat={crown} /></group>}
        {beard && (
          <mesh position={[0, -headR * 0.85, headR * 0.5]} rotation={[0.15, 0, 0]} geometry={lathe('beard', [[0.16, 0], [0.2, -0.35], [0.22, -0.75], [0.26, -1.05], [0.0, -1.1]], { seg: 24, sz: 0.7 })} scale={headR} material={beard} />
        )}
      </group>
    </group>
  )
}

function KhufuModel() {
  const serekh = M('khufuSerekh', () => new THREE.MeshPhysicalMaterial({ map: G('serekhTex', () => getTex('serekh')), roughness: 0.5, clearcoat: 0.3, color: '#f3e2bd' }))
  return (
    <group>
      <RBox size={[0.5, 0.1, 0.5]} r={0.01} material={MATS.plinth()} position={[0, 0.05, 0]} />
      <RBox size={[0.3, 0.06, 0.3]} r={0.02} material={MATS.velvetRed()} position={[0, 0.13, 0]} />
      <Plaque pos={[0, 0.06, 0.255]} w={0.2} rot={[-0.9, 0, 0]} />
      <group position={[0, 0.16, 0.02]} scale={0.46}>
        <RBox size={[0.46, 0.04, 0.6]} r={0.01} material={MATS.ivory()} position={[0, 0.02, 0.02]} />
        <group position={[0, -0.04, 0]}>
          <SeatedKing skin={MATS.ivory()} kilt={MATS.ivory()} crown={MATS.ivory()} flail={MATS.ivory()} throne={MATS.ivory()} throneSide={serekh} />
        </group>
      </group>
      <Vitrine w={0.44} h={0.66} d={0.44} y0={0.1} />
    </group>
  )
}

/* ── تمثال زوسر: جالس بالعباءة واللحية والنمس فوق شعر مستعار، عيناه مفقودتان ── */
function DjoserModel() {
  const nemesMat = M('djoserNemes', () => { const lime = MATS.limestoneWorn(); return new THREE.MeshStandardMaterial({ map: nemesTex(), bumpMap: lime.bumpMap, bumpScale: 1, roughness: 0.9, color: '#efe4cc', side: THREE.DoubleSide }) })
  const ins = M('djoserIns', () => new THREE.MeshStandardMaterial({ map: inscriptionTex('djoserInsT', 10, 2, '#5a4630', '#d8c7a2'), bumpMap: inscriptionTex('djoserInsB', 10, 2, '#000', '#999'), bumpScale: 2, roughness: 0.9 }))
  const lime = MATS.limestoneWorn()
  return (
    <group>
      <RBox size={[0.6, 0.1, 0.7]} r={0.015} material={lime} position={[0, 0.05, 0.04]} />
      <mesh position={[0, 0.06, 0.3901]} material={ins}><planeGeometry args={[0.56, 0.07]} /></mesh>
      {/* مسند الظهر العالي */}
      <RBox size={[0.46, 0.82, 0.08]} r={0.02} material={lime} position={[0, 0.5, -0.24]} />
      <group position={[0, 0.02, 0]}>
        <SeatedKing skin={lime} kilt={lime} cloak={lime} nemes nemesMat={nemesMat} beard={lime} eyes="empty" throne={lime} headR={0.105} />
      </group>
    </group>
  )
}

/* ── الكاتب الجالس: متربّع، بردية مفرودة على النقبة، عينان مطعّمتان ── */
function ScribeModel() {
  const skin = MATS.paintSkin(), kilt = MATS.paintWhite(), hair = MATS.paintBlack()
  const papyrus = M('scribePapyrus', () => new THREE.MeshStandardMaterial({ map: getTex('papyrus'), roughness: 0.85, side: THREE.DoubleSide }))
  return (
    <group>
      <RBox size={[0.6, 0.06, 0.5]} r={0.025} material={MATS.limestone()} position={[0, 0.03, 0]} />
      <Plaque pos={[0, 0.035, 0.255]} w={0.22} rot={[-0.9, 0, 0]} />
      {/* الساقان المتقاطعتان: الفخذان للخارج والساقان تتقاطعان تحت النقبة */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Seg a={[s * 0.07, 0.12, -0.03]} b={[s * 0.215, 0.105, 0.12]} rA={0.07} rB={0.052} material={kilt} bulge={0.05} />
          <mesh position={[s * 0.22, 0.1, 0.13]} material={skin}><sphereGeometry args={[0.048, 20, 14]} /></mesh>
          <Seg a={[s * 0.22, 0.095, 0.14]} b={[-s * 0.06, 0.085, 0.2 - (s > 0 ? 0.035 : 0)]} rA={0.044} rB={0.03} material={skin} bulge={0.18} bulgeAt={0.3} />
          <Foot pos={[-s * 0.1, 0.075, 0.185 - (s > 0 ? 0.035 : 0)]} s={[0.09, 0.07, 0.1]} mat={skin} rot={[0, -s * 1.45, 0]} />
        </group>
      ))}
      {/* النقبة مشدودة بين الركبتين كسطح للكتابة */}
      <mesh position={[0, 0.145, 0.06]} scale={[0.2, 0.03, 0.1]} material={kilt}><sphereGeometry args={[1, 48, 20]} /></mesh>
      <mesh position={[0, 0.12, -0.04]} scale={[0.17, 0.1, 0.17]} geometry={lathe('scribeKilt', [[0.9, 0], [0.95, 0.5], [0.86, 1]], { sz: 0.66 })} material={kilt} />
      {/* البردية: لفافة في اليد اليسرى وجزء مفرود على الحِجر */}
      <mesh position={[-0.1, 0.19, 0.1]} rotation={[0, 0, Math.PI / 2]} material={papyrus}><cylinderGeometry args={[0.02, 0.02, 0.12, 20]} /></mesh>
      <mesh position={[0.02, 0.186, 0.1]} rotation={[-Math.PI / 2 + 0.05, 0, 0]} material={papyrus}><planeGeometry args={[0.18, 0.1]} /></mesh>
      {/* الجذع: بطن ممتلئ كعادة تماثيل الكتبة */}
      <mesh position={[0, 0.2, -0.05]} scale={[0.142, 0.3, 0.17]} geometry={torsoGeo(1)} material={skin} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.13, 0.46, -0.055]} scale={[1, 0.9, 0.9]} material={skin}><sphereGeometry args={[0.048, 24, 16]} /></mesh>
          <Seg a={[s * 0.14, 0.46, -0.055]} b={[s * 0.16, 0.3, -0.01]} rA={0.039} rB={0.031} material={skin} bulge={0.12} />
          <mesh position={[s * 0.16, 0.3, -0.01]} material={skin}><sphereGeometry args={[0.031, 16, 12]} /></mesh>
          <Seg a={[s * 0.16, 0.3, -0.01]} b={[s * 0.075, 0.21, 0.1]} rA={0.031} rB={0.024} material={skin} bulge={0.12} />
        </group>
      ))}
      <Fist pos={[0.065, 0.205, 0.115]} rot={[0.3, 0, 0]} s={0.075} mat={skin} />
      <Fist pos={[-0.09, 0.2, 0.11]} rot={[0.3, 0, 0.2]} s={0.075} mat={skin} />
      <mesh position={[0.07, 0.2, 0.135]} rotation={[1.1, 0, -0.4]} material={MATS.woodDark()}><cylinderGeometry args={[0.003, 0.002, 0.09, 6]} /></mesh>
      {/* الرقبة والرأس */}
      <mesh position={[0, 0.505, -0.05]} material={skin}><cylinderGeometry args={[0.037, 0.045, 0.08, 20]} /></mesh>
      <group position={[0, 0.6, -0.035]} rotation={[0.04, 0, 0]}>
        <Head r={0.082} skin={skin} eyes="inlay" />
        <mesh geometry={capWigGeo()} scale={0.082} material={hair} />
      </group>
    </group>
  )
}

/* ── حتب دي إف: جاثٍ على ركبتيه، يداه على فخذيه، جرانيت أحمر ── */
function HetepdiefModel() {
  const g = MATS.granite()
  const ins = M('hetepIns', () => new THREE.MeshStandardMaterial({ map: inscriptionTex('hetepInsT', 3, 4, '#2a120c', '#a85a48'), transparent: true, opacity: 0.85, roughness: 0.5 }))
  return (
    <group>
      <RBox size={[0.34, 0.06, 0.46]} r={0.015} material={g} position={[0, 0.03, -0.03]} />
      <Plaque pos={[0, 0.035, 0.205]} w={0.18} rot={[-0.9, 0, 0]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          {/* الساق ممدودة للخلف على القاعدة وأصابع القدم مثنية */}
          <Seg a={[s * 0.065, 0.1, 0.11]} b={[s * 0.065, 0.1, -0.17]} rA={0.042} rB={0.032} material={g} bulge={0.18} bulgeAt={0.4} />
          <Foot pos={[s * 0.065, 0.075, -0.18]} s={[0.085, 0.07, 0.08]} mat={g} rot={[0.5, Math.PI, 0]} />
          <mesh position={[s * 0.065, 0.1, 0.115]} material={g}><sphereGeometry args={[0.046, 20, 14]} /></mesh>
          {/* الفخذ صاعدًا من الركبة إلى الورك (جالس على عقبيه) */}
          <Seg a={[s * 0.065, 0.11, 0.11]} b={[s * 0.07, 0.2, -0.1]} rA={0.052} rB={0.064} material={g} bulge={0.06} />
          {/* الذراع واليد المبسوطة على الفخذ */}
          <mesh position={[s * 0.125, 0.47, -0.1]} scale={[1, 0.9, 0.9]} material={g}><sphereGeometry args={[0.045, 24, 16]} /></mesh>
          <Seg a={[s * 0.135, 0.47, -0.1]} b={[s * 0.145, 0.32, -0.07]} rA={0.037} rB={0.03} material={g} bulge={0.12} />
          <mesh position={[s * 0.145, 0.32, -0.07]} material={g}><sphereGeometry args={[0.03, 16, 12]} /></mesh>
          <Seg a={[s * 0.145, 0.32, -0.07]} b={[s * 0.085, 0.215, 0.02]} rA={0.03} rB={0.024} material={g} bulge={0.1} />
          <FlatHand pos={[s * 0.072, 0.2, 0.06]} rot={[-0.42, 0, 0]} s={0.075} mat={g} />
        </group>
      ))}
      <mesh position={[0, 0.2, -0.1]} scale={[0.15, 0.3, 0.17]} geometry={torsoGeo(0)} material={g} />
      <mesh position={[0, 0.2, -0.09]} scale={[0.115, 0.06, 0.12]} material={g}><sphereGeometry args={[1, 24, 16]} /></mesh>
      {/* أسماء الملوك الثلاثة على الكتف الخلفي */}
      <mesh position={[0.07, 0.43, -0.164]} rotation={[0.1, Math.PI, 0]} material={ins}><planeGeometry args={[0.065, 0.085]} /></mesh>
      <mesh position={[0, 0.505, -0.1]} material={g}><cylinderGeometry args={[0.034, 0.042, 0.08, 20]} /></mesh>
      <group position={[0, 0.59, -0.09]}>
        <Head r={0.075} skin={g} eyes="carved" ears={false} />
        <mesh geometry={capWigGeo(0.08, true)} scale={0.075} material={g} />
      </group>
    </group>
  )
}


/* ═════════════════════════ PALACE OF PRINCE MOHAMED ALI ═════════════════════════ */

/* طيّات قماش: مستوى مقسّم تُزاح رؤوسه بموجات (ستائر/أغطية) */
function clothGeo(key, w, h, { folds = 8, amp = 0.03, pinchY = null, pinch = 0, sag = 0, seg = [48, 64] } = {}) {
  return G(key, () => {
    const g = new THREE.PlaneGeometry(w, h, seg[0], seg[1])
    g.translate(0, -h / 2, 0)
    return displace(g, (v) => {
      const u = (v.x + w / 2) / w, t = -v.y / h
      let x = v.x, z = Math.sin(u * Math.PI * folds) * amp * (0.4 + 0.6 * t)
      if (pinchY !== null) {
        const k = Math.exp(-(((t - pinchY) / 0.12) ** 2)) * pinch
        x = mix(x, (u - 0.5) * w * 0.25 + (pinch > 0 ? w * 0.38 : 0), k)
        z *= 1 + k * 1.5
      }
      v.set(x, v.y - sag * Math.sin(u * Math.PI), z)
    })
  })
}

/* ── السرير الفضي لأمينة هانم إلهامي ── */
const BED_POST = [[0.075, 0], [0.085, 0.05], [0.06, 0.12], [0.09, 0.22], [0.1, 0.3], [0.065, 0.4], [0.055, 0.55], [0.06, 1.2], [0.055, 1.75], [0.075, 1.82], [0.08, 1.9], [0.05, 1.97], [0.055, 2.25], [0.08, 2.3]]

function bedPostGeo() {
  return lathe('bedPost2', BED_POST, {
    seg: 48, n: 160,
    fn: (v, u, t) => {
      // تضليع (فلوتينج) في جسم العمود
      if (v.y > 0.6 && v.y < 1.7) { const a = Math.atan2(v.x, v.z); const k = 1 - 0.07 * Math.max(0, Math.cos(a * 12)) ** 2; v.x *= k; v.z *= k }
      // التفاف حلزوني أسفل العمود
      if (v.y > 0.12 && v.y < 0.42) { const a = Math.atan2(v.x, v.z) + v.y * 30; const k = 1 + 0.06 * Math.sin(a * 6); v.x *= k; v.z *= k }
    },
  })
}

function archShape(w, h, rise, base = 0) {
  const sh = new THREE.Shape()
  sh.moveTo(-w / 2, base)
  sh.lineTo(-w / 2, h)
  sh.bezierCurveTo(-w * 0.32, h, -w * 0.22, h + rise * 0.2, -w * 0.14, h + rise * 0.55)
  sh.bezierCurveTo(-w * 0.08, h + rise * 0.9, -w * 0.04, h + rise, 0, h + rise)
  sh.bezierCurveTo(w * 0.04, h + rise, w * 0.08, h + rise * 0.9, w * 0.14, h + rise * 0.55)
  sh.bezierCurveTo(w * 0.22, h + rise * 0.2, w * 0.32, h, w / 2, h)
  sh.lineTo(w / 2, base)
  sh.closePath()
  return sh
}

function boardGeo(key, w, h, rise, base) {
  return G(key, () => {
    const g = new THREE.ExtrudeGeometry(archShape(w, h, rise, base), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 4, curveSegments: 40 })
    g.translate(0, 0, -0.025)
    return boundsUV(g)
  })
}

function scallopGeo(key, w, h, n) {
  return G(key, () => {
    const sh = new THREE.Shape()
    sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, -h * 0.6)
    for (let i = n - 1; i >= 0; i--) { const x0 = -w / 2 + ((i + 1) * w) / n, x1 = -w / 2 + (i * w) / n; sh.quadraticCurveTo((x0 + x1) / 2, -h * 1.25, x1, -h * 0.6) }
    sh.closePath()
    return new THREE.ShapeGeometry(sh, 12)
  })
}

function Tassel({ pos, s = 1 }) {
  return (
    <group position={pos} scale={s}>
      <mesh material={MATS.gold()}><sphereGeometry args={[0.025, 16, 12]} /></mesh>
      <mesh position={[0, -0.06, 0]} geometry={lathe('tassel', [[0.01, 0.04], [0.02, 0.0], [0.03, -0.05], [0.032, -0.08], [0.0, -0.085]], { seg: 20 })} material={MATS.silkGold()} />
    </group>
  )
}

function SilverBedModel() {
  const L = 2.1, Wd = 1.45, px = 1.0, pz = 0.68
  const S = MATS.silver(), SR = MATS.silverRelief(), Au = MATS.gold()
  const velvet = MATS.velvetRed(), silk = MATS.silkIvory()
  const curtainMat = M('bedCurtain', () => { const m = MATS.velvetRed().clone(); m.side = THREE.DoubleSide; return m })
  const valMat = M('bedValance', () => { const m = MATS.velvetRed().clone(); m.side = THREE.DoubleSide; return m })
  return (
    <group>
      {/* الأعمدة الأربعة المخروطة المضلّعة بتيجان ذهبية */}
      {[[-px, -pz], [px, -pz], [-px, pz], [px, pz]].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh geometry={bedPostGeo()} material={S} />
          <mesh position={[0, 2.3, 0]} geometry={lathe('bedUrn', [[0.07, 0], [0.09, 0.04], [0.06, 0.1], [0.08, 0.16], [0.03, 0.24], [0.012, 0.32], [0.0, 0.33]], { seg: 32 })} material={Au} />
        </group>
      ))}
      {/* الهيكل الجانبي بزخارف أرابيسك نافرة */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <RBox size={[2 * px - 0.12, 0.26, 0.05]} r={0.012} material={SR} position={[0, 0.42, s * pz]} />
          <RBox size={[2 * px - 0.1, 0.03, 0.07]} r={0.01} material={Au} position={[0, 0.56, s * pz]} />
          <RBox size={[2 * px - 0.1, 0.03, 0.07]} r={0.01} material={Au} position={[0, 0.28, s * pz]} />
        </group>
      ))}
      {/* لوح الرأس العالي المقوّس + ميدالية وتاج */}
      <group position={[-px - 0.01, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh geometry={boardGeo('headboard', 2 * pz - 0.1, 1.45, 0.42, 0.25)} material={SR} />
        <mesh position={[0, 1.2, 0.045]} material={Au}><torusGeometry args={[0.17, 0.02, 12, 48]} /></mesh>
        <mesh position={[0, 1.2, 0.04]} material={velvet}><circleGeometry args={[0.155, 40]} /></mesh>
        <mesh position={[0, 1.2, 0.05]} scale={[1, 1, 0.3]} material={Au}><sphereGeometry args={[0.05, 20, 14]} /></mesh>
        <group position={[0, 1.9, 0]}>
          <mesh geometry={lathe('crest', [[0.0, 0], [0.12, 0.0], [0.1, 0.05], [0.13, 0.1], [0.06, 0.16], [0.03, 0.22], [0.0, 0.24]], { seg: 32, sz: 0.4 })} material={Au} />
        </group>
      </group>
      {/* لوح القدم */}
      <group position={[px + 0.01, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh geometry={boardGeo('footboard', 2 * pz - 0.1, 0.78, 0.2, 0.25)} material={SR} />
        <mesh position={[0, 0.82, 0.045]} material={Au}><torusGeometry args={[0.1, 0.014, 10, 40]} /></mesh>
      </group>
      {/* الفراش والغطاء المخملي المنسدل والوسائد */}
      <RBox size={[2 * px - 0.14, 0.24, 2 * pz - 0.12]} r={0.08} material={silk} position={[0, 0.72, 0]} />
      <RBox size={[1.45, 0.04, 2 * pz - 0.06]} r={0.02} material={velvet} position={[0.22, 0.85, 0]} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.22, 0.86, s * (pz - 0.02)]} rotation={[0, s < 0 ? Math.PI : 0, 0]} geometry={clothGeo('bedDrape', 1.45, 0.42, { folds: 7, amp: 0.02 })} material={curtainMat} />
      ))}
      <mesh position={[px - 0.04, 0.86, 0]} rotation={[0, Math.PI / 2, 0]} geometry={clothGeo('bedDrapeFoot', 2 * pz - 0.06, 0.38, { folds: 5, amp: 0.02 })} material={curtainMat} />
      {[-0.32, 0.32].map((z) => (
        <mesh key={z} position={[-px + 0.3, 0.92, z]} rotation={[0, 0, 0.35]} scale={[0.13, 0.1, 0.28]} material={silk}><sphereGeometry args={[1, 32, 20]} /></mesh>
      ))}
      <mesh position={[-px + 0.48, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]} material={velvet}><capsuleGeometry args={[0.075, 0.95, 8, 24]} /></mesh>
      {[-1, 1].map((s) => <Tassel key={s} pos={[-px + 0.48, 0.86, s * 0.6]} s={1.2} />)}
      {/* المظلة: إطار علوي + قبة مقوّسة + كورنيش + ذؤابة */}
      <group position={[0, 2.3, 0]}>
        {[-1, 1].map((s) => (
          <group key={s}>
            <RBox size={[2 * px + 0.16, 0.09, 0.08]} r={0.02} material={S} position={[0, 0, s * pz]} />
            <RBox size={[0.08, 0.09, 2 * pz + 0.16]} r={0.02} material={S} position={[s * px, 0, 0]} />
            <RBox size={[2 * px + 0.2, 0.025, 0.1]} r={0.01} material={Au} position={[0, 0.055, s * pz]} />
            <RBox size={[0.1, 0.025, 2 * pz + 0.2]} r={0.01} material={Au} position={[s * px, 0.055, 0]} />
          </group>
        ))}
        <mesh position={[0, 0.04, 0]} scale={[px + 0.02, 0.48, pz + 0.02]} material={SR}>
          <sphereGeometry args={[1, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {/* أضلاع ذهبية على القبة */}
        {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((a) => (
          <mesh key={a} position={[0, 0.04, 0]} rotation={[0, a, 0]} scale={[Math.hypot((px + 0.03) * Math.cos(a), (pz + 0.03) * Math.sin(a)), 0.49, 1]} material={Au}>
            <torusGeometry args={[1, 0.012, 8, 64, Math.PI]} />
          </mesh>
        ))}
        <mesh position={[0, 0.5, 0]} geometry={lathe('bedFinial', [[0.06, 0], [0.09, 0.05], [0.05, 0.12], [0.07, 0.2], [0.02, 0.3], [0.035, 0.36], [0.0, 0.44]], { seg: 32 })} material={Au} />
        {/* الكورنيش المخملي المسنّن */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[0, -0.03, s * (pz + 0.045)]} rotation={[0, s < 0 ? Math.PI : 0, 0]} geometry={scallopGeo('valL', 2 * px + 0.12, 0.26, 9)} material={valMat} />
            <mesh position={[s * (px + 0.045), -0.03, 0]} rotation={[0, s * Math.PI / 2, 0]} geometry={scallopGeo('valW', 2 * pz + 0.12, 0.26, 6)} material={valMat} />
          </group>
        ))}
        {Array.from({ length: 10 }).map((_, i) => <Tassel key={i} pos={[-px - 0.06 + (i * (2 * px + 0.12)) / 9, -0.3, pz + 0.05]} s={0.8} />)}
      </group>
      {/* ستارتان مربوطتان عند عمودَي الرأس */}
      {[-1, 1].map((s) => (
        <group key={s} position={[-px + 0.13, 2.26, s * (pz - 0.18)]} rotation={[0, Math.PI / 2 + (s < 0 ? Math.PI : 0), 0]}>
          <mesh geometry={clothGeo('bedCurtain', 0.42, 2.05, { folds: 9, amp: 0.035, pinchY: 0.55, pinch: 1 })} material={curtainMat} />
          <mesh position={[0.16, -1.13, 0.02]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 1.4]} material={Au}><torusGeometry args={[0.06, 0.012, 8, 24]} /></mesh>
          <Tassel pos={[0.18, -1.2, 0.05]} />
        </group>
      ))}
    </group>
  )
}

/* ── السجادة القشقائية الفارسية: أربعة معينات، ديوك، حواف متعددة، شراشيب ── */
function qashqaiTex(bump) {
  return ctex(`qashqai2${bump ? 'b' : ''}`, 900, 1600, (g, w, h, r) => {
    const C = { red: '#8d201b', red2: '#9f2a20', navy: '#1b2246', ivory: '#e7dcc0', gold: '#d4a23a', blue: '#3e6aa8', green: '#4f6b3a', brown: '#4a2a1a', orange: '#c4622a' }
    const fillR = (x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(x, y, ww, hh) }
    fillR(0, 0, w, h, C.red)
    // أبرش: تموجات لونية أفقية طبيعية في الصباغة
    for (let y = 0; y < h; y += 6) { g.fillStyle = `rgba(${r() > 0.5 ? '120,20,15' : '170,50,35'},${0.05 + r() * 0.12})`; g.fillRect(0, y, w, 6 + r() * 20) }
    // الحواف
    const B = 22, MB = 86
    fillR(0, 0, w, h, C.navy)
    fillR(B, B, w - 2 * B, h - 2 * B, C.ivory)
    fillR(B + 8, B + 8, w - 2 * (B + 8), h - 2 * (B + 8), C.navy)
    // زخرفة الحافة الرئيسية: وحدات مثمنة متدرجة
    const motif = (x, y, s, c1, c2) => {
      g.fillStyle = c1
      g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + Math.PI / 8; g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s) } g.closePath(); g.fill()
      g.fillStyle = c2; g.fillRect(x - s * 0.35, y - s * 0.35, s * 0.7, s * 0.7)
      g.fillStyle = C.ivory; g.fillRect(x - s * 0.12, y - s * 0.12, s * 0.24, s * 0.24)
    }
    const cols = [C.red, C.gold, C.blue, C.ivory, C.green]
    for (let x = B + MB / 2; x < w - B; x += 62) { motif(x, B + 8 + MB / 2 - 4, 22, cols[Math.floor(r() * 5)], C.navy); motif(x, h - B - 8 - MB / 2 + 4, 22, cols[Math.floor(r() * 5)], C.navy) }
    for (let y = B + MB * 1.5; y < h - B - MB; y += 62) { motif(B + 8 + MB / 2 - 4, y, 22, cols[Math.floor(r() * 5)], C.navy); motif(w - B - 8 - MB / 2 + 4, y, 22, cols[Math.floor(r() * 5)], C.navy) }
    // حارس داخلي: مثلثات متبادلة
    const ix = B + 8 + MB, iy = B + 8 + MB
    fillR(ix, iy, w - 2 * ix, h - 2 * iy, C.ivory)
    g.fillStyle = C.red
    for (let x = ix; x < w - ix; x += 14) { g.beginPath(); g.moveTo(x, iy); g.lineTo(x + 7, iy + 10); g.lineTo(x + 14, iy); g.fill(); g.beginPath(); g.moveTo(x, h - iy); g.lineTo(x + 7, h - iy - 10); g.lineTo(x + 14, h - iy); g.fill() }
    for (let y = iy; y < h - iy; y += 14) { g.beginPath(); g.moveTo(ix, y); g.lineTo(ix + 10, y + 7); g.lineTo(ix, y + 14); g.fill(); g.beginPath(); g.moveTo(w - ix, y); g.lineTo(w - ix - 10, y + 7); g.lineTo(w - ix, y + 14); g.fill() }
    // المتن الأحمر
    const fx = ix + 16, fy = iy + 16, fw = w - 2 * fx, fh = h - 2 * fy
    fillR(fx, fy, fw, fh, C.red)
    for (let y = fy; y < fy + fh; y += 5) { g.fillStyle = `rgba(${r() > 0.5 ? '110,18,14' : '175,55,38'},${0.05 + r() * 0.1})`; g.fillRect(fx, y, fw, 5 + r() * 26) }
    // المعينات الأربعة المتدرجة بخطاطيف
    const lozenge = (cx, cy, rw, rh) => {
      const step = (k, c) => {
        g.fillStyle = c
        g.beginPath()
        const n = 9
        for (let i = 0; i <= n; i++) { const t = i / n; g.lineTo(cx + rw * k * t, cy - rh * k * (1 - t)) }
        for (let i = 0; i <= n; i++) { const t = i / n; g.lineTo(cx + rw * k * (1 - t), cy + rh * k * t) }
        for (let i = 0; i <= n; i++) { const t = i / n; g.lineTo(cx - rw * k * t, cy + rh * k * (1 - t)) }
        for (let i = 0; i <= n; i++) { const t = i / n; g.lineTo(cx - rw * k * (1 - t), cy - rh * k * t) }
        g.closePath(); g.fill()
      }
      step(1.0, C.ivory); step(0.92, C.navy); step(0.7, C.red2); step(0.5, C.ivory); step(0.36, C.blue); step(0.18, C.gold)
      g.strokeStyle = C.navy; g.lineWidth = 6
      for (let i = 0; i < 8; i++) {
        const t = (i + 0.5) / 8
        for (const [sx, sy] of [[1, -1], [1, 1], [-1, 1], [-1, -1]]) {
          const x = cx + sx * rw * (sy < 0 ? t : 1 - t), y = cy + sy * rh * (sy < 0 ? 1 - t : t) * 1
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + sx * 14, y + sy * 14); g.lineTo(x + sx * 14, y + sy * 4); g.stroke()
        }
      }
    }
    const n = 4, ly = fh / n
    g.fillStyle = C.navy; g.fillRect(w / 2 - 5, fy + ly * 0.3, 10, fh - ly * 0.6)
    for (let i = 0; i < n; i++) lozenge(w / 2, fy + ly * (i + 0.5), fw * 0.33, ly * 0.42)
    // ديوك ونجوم وزخارف صغيرة متناثرة في المتن
    const rooster = (x, y, s, dir) => {
      g.save(); g.translate(x, y); g.scale(dir * s, s)
      g.fillStyle = [C.ivory, C.gold, C.blue, C.navy][Math.floor(r() * 4)]
      g.beginPath(); g.ellipse(0, 0, 14, 9, -0.2, 0, Math.PI * 2); g.fill()
      g.beginPath(); g.arc(13, -12, 5, 0, Math.PI * 2); g.fill()
      g.fillStyle = C.red2; g.beginPath(); g.moveTo(10, -17); g.lineTo(13, -22); g.lineTo(16, -17); g.fill()
      g.strokeStyle = C.navy; g.lineWidth = 3
      for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-12, -3); g.quadraticCurveTo(-24, -18 - k * 5, -16 - k * 4, -26 + k * 3); g.stroke() }
      g.beginPath(); g.moveTo(-2, 8); g.lineTo(-4, 17); g.moveTo(4, 8); g.lineTo(6, 17); g.stroke()
      g.restore()
    }
    const star = (x, y, s) => { g.fillStyle = [C.ivory, C.gold, C.blue][Math.floor(r() * 3)]; g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, rr = i % 2 ? s * 0.45 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) } g.closePath(); g.fill() }
    for (let i = 0; i < 70; i++) {
      const x = fx + 20 + r() * (fw - 40), y = fy + 20 + r() * (fh - 40)
      const dx = Math.abs(x - w / 2) / (fw * 0.33), dy = Math.abs(((y - fy) % ly) - ly / 2) / (ly * 0.42)
      if (dx + dy < 1.15) continue
      if (r() < 0.4) rooster(x, y, 0.9 + r() * 0.4, r() < 0.5 ? 1 : -1)
      else star(x, y, 7 + r() * 6)
    }
    // نسيج العُقد + بلى
    if (bump) {
      const img = g.getImageData(0, 0, w, h)
      for (let i = 0; i < w * h; i++) { const l = 0.3 * img.data[i * 4] + 0.6 * img.data[i * 4 + 1] + 0.1 * img.data[i * 4 + 2]; const x = i % w, y = (i / w) | 0; const knot = ((x % 4) < 2) ^ ((y % 4) < 2) ? 18 : -18; const v = clamp(110 + l * 0.25 + knot + (r() - 0.5) * 30, 0, 255); img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v }
      g.putImageData(img, 0, 0)
    } else {
      g.globalAlpha = 0.06; g.fillStyle = '#000'
      for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1)
      for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h)
      g.globalAlpha = 1
      for (let i = 0; i < 14; i++) { const gr = g.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 60 + r() * 120); g.globalAlpha = 0.12 }
      g.globalAlpha = 1
      const f = makeFbm(rng(4), 4, 4)
      const img = g.getImageData(0, 0, w, h)
      for (let i = 0; i < w * h; i++) { const x = i % w, y = (i / w) | 0; const wear = clamp((f(x / w, y / h) - 0.62) * 3, 0, 0.35); for (let c = 0; c < 3; c++) img.data[i * 4 + c] = mix(img.data[i * 4 + c], 200, wear) }
      g.putImageData(img, 0, 0)
    }
  }, { srgb: !bump })
}

function CarpetModel() {
  const W = 1.53, Lg = 2.7
  const rug = M('qashqaiMat', () => new THREE.MeshPhysicalMaterial({ map: qashqaiTex(false), bumpMap: qashqaiTex(true), bumpScale: 1.2, roughness: 0.95, sheen: 0.6, sheenColor: new THREE.Color('#ffb3a0'), sheenRoughness: 0.6 }))
  const top = G('rugTop', () => {
    const g = new THREE.PlaneGeometry(Lg, W, 90, 50)
    g.rotateX(-Math.PI / 2)
    const f = makeFbm(rng(9), 3, 3)
    return displace(g, (v) => {
      const u = v.x / Lg + 0.5, t = v.z / W + 0.5
      v.y = 0.022 + (f(u, t) - 0.5) * 0.02 + 0.012 * Math.sin(u * 7 + t * 2) * Math.sin(t * Math.PI)
      // حواف مرفوعة قليلًا
      v.y += 0.01 * (smooth(0.04, 0, Math.min(t, 1 - t)) + smooth(0.03, 0, Math.min(u, 1 - u)))
    })
  })
  // جعل الصورة طوليًا مع طول السجادة
  const uvFix = useMemo(() => { const g = top.clone(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const x = uv.getX(i), y = uv.getY(i); uv.setXY(i, y, x) } return g }, [top])
  const fringe = G('rugFringe', () => {
    const geos = []
    const rr = rng(33)
    for (const sx of [-1, 1]) for (let i = 0; i < 70; i++) {
      const z = -W / 2 + 0.03 + (i * (W - 0.06)) / 69
      const len = 0.07 + rr() * 0.03
      const c = new THREE.CatmullRomCurve3([V3(sx * Lg / 2, 0.018, z), V3(sx * (Lg / 2 + len * 0.5), 0.004, z + (rr() - 0.5) * 0.01), V3(sx * (Lg / 2 + len), 0.003, z + (rr() - 0.5) * 0.02)])
      geos.push(new THREE.TubeGeometry(c, 6, 0.0035, 4, false))
    }
    return mergeGeometries(geos)
  })
  return (
    <group>
      <mesh geometry={uvFix} material={rug} />
      <RBox size={[Lg - 0.02, 0.006, W - 0.02]} r={0.002} material={M('rugUnder', () => new THREE.MeshStandardMaterial({ color: '#5c2018', roughness: 1 }))} position={[0, 0.003, 0]} />
      {/* حافة جانبية ملفوفة (السيلفيدج) */}
      {[-1, 1].map((s) => <mesh key={s} position={[0, 0.02, s * W / 2]} rotation={[0, 0, Math.PI / 2]} material={M('rugEdge', () => new THREE.MeshStandardMaterial({ color: '#1b2246', roughness: 0.95 }))}><capsuleGeometry args={[0.012, Lg - 0.03, 4, 8]} /></mesh>)}
      <mesh geometry={fringe} material={M('rugFringeMat', () => new THREE.MeshStandardMaterial({ color: '#ece2c8', roughness: 0.9 }))} />
    </group>
  )
}

/* ── مجموعة المنشّات: مقابض عاج/ذهب/فضة بأطواق مرصعة وذيول شعر ── */
function hairTuftGeo(key, n, len, spread, flatten, seed) {
  return G(key, () => {
    const rr = rng(seed)
    const geos = []
    for (let i = 0; i < n; i++) {
      const a = rr() * Math.PI * 2, r0 = Math.sqrt(rr()) * 0.014
      const sp = spread * (0.3 + rr() * 0.7)
      const dx = Math.cos(a) * sp, dz = Math.sin(a) * sp * flatten
      const l = len * (0.85 + rr() * 0.3)
      const pts = []
      for (let k = 0; k <= 6; k++) {
        const t = k / 6
        pts.push(V3(Math.cos(a) * r0 * flatten ** 0 + dx * t * l * (0.6 + t * 0.6), t * l, Math.sin(a) * r0 * flatten + dz * t * l * (0.6 + t * 0.6) + Math.sin(t * 5 + i) * 0.003))
      }
      geos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.0012, 3, false))
    }
    return mergeGeometries(geos)
  })
}

function Whisk({ handle, hair, seed, len = 0.34 }) {
  const gem = M('gemRuby', () => new THREE.MeshPhysicalMaterial({ color: '#a3001b', roughness: 0.02, clearcoat: 1, ior: 1.77, transmission: 0, metalness: 0.1, envMapIntensity: 2 }))
  return (
    <group>
      <mesh geometry={lathe('whiskHandle2', [[0.012, 0], [0.018, 0.012], [0.012, 0.03], [0.016, 0.06], [0.013, 0.12], [0.015, 0.2], [0.012, 0.24], [0.018, 0.26], [0.014, 0.28]], { seg: 32 })} material={handle} />
      {[0.0, 0.06, 0.2].map((y) => <mesh key={y} position={[0, y + 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} material={MATS.gold()}><torusGeometry args={[0.017, 0.003, 8, 24]} /></mesh>)}
      <mesh position={[0, 0.3, 0]} geometry={lathe('whiskCollar', [[0.014, 0], [0.022, 0.01], [0.024, 0.03], [0.02, 0.045], [0.016, 0.05]], { seg: 32 })} material={MATS.gold()} />
      {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[Math.sin((i * Math.PI) / 3) * 0.024, 0.32, Math.cos((i * Math.PI) / 3) * 0.024]} material={gem}><icosahedronGeometry args={[0.005, 0]} /></mesh>)}
      <mesh position={[0, 0.345, 0]} geometry={hairTuftGeo(`tuft${seed}`, 220, len, 0.22, 0.3, seed)} material={hair} />
    </group>
  )
}

function DisplayCase({ w, d, tilt = 0.5, board, children, glassH = 0.34 }) {
  const rise = d * Math.sin(tilt)
  return (
    <group>
      {/* قاعدة خشبية بحافة مذهّبة */}
      <RBox size={[w + 0.08, 0.08, d + 0.08]} r={0.015} material={MATS.woodDark()} position={[0, 0.04, 0]} />
      <RBox size={[w + 0.1, 0.02, d + 0.1]} r={0.008} material={MATS.gold()} position={[0, 0.085, 0]} />
      {/* اللوح المائل المكسو بالمخمل (يرتفع للخلف) */}
      <group position={[0, 0.1, d / 2]} rotation={[tilt, 0, 0]}>
        <group position={[0, 0.015, -d / 2]}>
          <RBox size={[w, 0.03, d]} r={0.01} material={board} />
          <group position={[0, 0.016, 0]}>{children}</group>
        </group>
      </group>
      <RBox size={[w, rise, 0.03]} r={0.008} material={MATS.woodDark()} position={[0, 0.1 + rise / 2, -d / 2 + 0.03]} />
      <Vitrine w={w + 0.04} h={glassH} d={d + 0.04} y0={0.095} />
    </group>
  )
}

function FlyWhisksModel() {
  const hairs = [
    M('hairWhite', () => new THREE.MeshStandardMaterial({ color: '#efe9dc', roughness: 0.55 })),
    M('hairBlack', () => new THREE.MeshStandardMaterial({ color: '#141210', roughness: 0.45 })),
    M('hairHoney', () => new THREE.MeshStandardMaterial({ color: '#b88a4e', roughness: 0.5 })),
    M('hairWhite', () => null),
  ]
  const handles = [MATS.ivory(), MATS.gold(), MATS.silver(), M('tortoise', () => new THREE.MeshPhysicalMaterial({ color: '#5a2a10', roughness: 0.2, clearcoat: 1, map: stoneTex('tort', '#2b1206', '#9a5a22', { base: 6, grain: 0.6 }).map }))]
  return (
    <group>
      <DisplayCase w={1.0} d={0.62} board={MATS.velvetGreen()} tilt={0.42}>
        {[-0.33, -0.11, 0.11, 0.33].map((x, i) => (
          <group key={i} position={[x, 0.01, 0.24]} rotation={[-Math.PI / 2, 0, (i - 1.5) * 0.08]}>
            <Whisk handle={handles[i]} hair={hairs[i]} seed={10 + i} />
          </group>
        ))}
      </DisplayCase>
    </group>
  )
}

/* ── مجموعة الأوسمة والرصائع: نجوم فضية مضلعة، ميناء، أحجار كريمة، أشرطة ── */
function rayGeo(len, wid) {
  return G(`ray${len}${wid}`, () => {
    const sh = new THREE.Shape()
    sh.moveTo(0, 0); sh.lineTo(wid, len * 0.08); sh.lineTo(0, len); sh.lineTo(-wid, len * 0.08); sh.closePath()
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.006, bevelSize: wid * 0.9, bevelSegments: 1 })
    return g
  })
}

function enamelTex(kind) {
  return ctex(`enamel-${kind}`, 256, 256, (g, w, h) => {
    const cx = w / 2
    g.fillStyle = kind === 'red' ? '#a3121e' : '#0f5a3a'; g.beginPath(); g.arc(cx, cx, w / 2, 0, Math.PI * 2); g.fill()
    g.fillStyle = kind === 'red' ? '#0f5a3a' : '#a3121e'; g.beginPath(); g.arc(cx, cx, w * 0.32, 0, Math.PI * 2); g.fill()
    g.strokeStyle = '#f3d27a'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cx, w * 0.34, 0, Math.PI * 2); g.stroke()
    // كتابة على الحلقة (خطوط مذهبة مموجة)
    g.lineWidth = 3
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; const r1 = w * 0.38, r2 = w * 0.46; g.beginPath(); g.moveTo(cx + Math.cos(a) * r1, cx + Math.sin(a) * r1); g.quadraticCurveTo(cx + Math.cos(a + 0.08) * (r1 + r2) / 2 + 4, cx + Math.sin(a + 0.08) * (r1 + r2) / 2, cx + Math.cos(a + 0.05) * r2, cx + Math.sin(a + 0.05) * r2); g.stroke() }
    // هلال ونجوم في المركز
    g.fillStyle = '#f3d27a'
    g.beginPath(); g.arc(cx - 6, cx, w * 0.18, 0, Math.PI * 2); g.fill()
    g.fillStyle = kind === 'red' ? '#0f5a3a' : '#a3121e'; g.beginPath(); g.arc(cx + 6, cx - 2, w * 0.16, 0, Math.PI * 2); g.fill()
    g.fillStyle = '#f3d27a'
    for (const [dx, dy] of [[22, -18], [30, 2], [22, 20]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 ? 3 : 7; g.lineTo(cx + dx + Math.cos(a) * rr, cx + dy + Math.sin(a) * rr) } g.fill() }
  })
}

function ribbonTex(a, b) {
  return ctex(`ribbon-${a}${b}`, 128, 128, (g, w, h) => {
    g.fillStyle = a; g.fillRect(0, 0, w, h)
    g.fillStyle = b; g.fillRect(w * 0.12, 0, w * 0.1, h); g.fillRect(w * 0.78, 0, w * 0.1, h)
    g.globalAlpha = 0.12; g.fillStyle = '#000'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1); g.globalAlpha = 1
  })
}

function Star({ points = 8, len = 0.11, metal, enamel, gems }) {
  const rays = []
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2
    rays.push(<mesh key={`m${i}`} rotation={[0, 0, a]} geometry={rayGeo(len, 0.012)} material={metal} />)
    rays.push(<mesh key={`l${i}`} rotation={[0, 0, a + 0.16]} geometry={rayGeo(len * 0.78, 0.009)} material={metal} />)
    rays.push(<mesh key={`r${i}`} rotation={[0, 0, a - 0.16]} geometry={rayGeo(len * 0.78, 0.009)} material={metal} />)
  }
  return (
    <group>
      {rays}
      <mesh position={[0, 0, 0.012]} rotation={[Math.PI / 2, 0, 0]} material={MATS.gold()}><cylinderGeometry args={[0.042, 0.042, 0.012, 48]} /></mesh>
      <mesh position={[0, 0, 0.0185]} material={M(`enamelMat-${enamel}`, () => new THREE.MeshPhysicalMaterial({ map: enamelTex(enamel), roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 }))}><circleGeometry args={[0.038, 48]} /></mesh>
      <mesh position={[0, 0, 0.018]} material={MATS.gold()}><torusGeometry args={[0.04, 0.003, 8, 48]} /></mesh>
      {gems && Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2
        return <mesh key={i} position={[Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0.016]} material={i % 2 ? gems[0] : gems[1]}><octahedronGeometry args={[0.0055, 0]} /></mesh>
      })}
    </group>
  )
}

function MedallionsModel() {
  const diamond = M('gemDiamond', () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0, metalness: 0, clearcoat: 1, ior: 2.4, envMapIntensity: 3, specularIntensity: 1 }))
  const emerald = M('gemEmerald', () => new THREE.MeshPhysicalMaterial({ color: '#0f7a45', roughness: 0.02, clearcoat: 1, envMapIntensity: 2 }))
  const ruby = M('gemRuby', () => new THREE.MeshPhysicalMaterial({ color: '#a3001b', roughness: 0.02, clearcoat: 1, ior: 1.77, metalness: 0.1, envMapIntensity: 2 }))
  const ribbonMat = (a, b) => M(`ribbonMat-${a}${b}`, () => new THREE.MeshPhysicalMaterial({ map: ribbonTex(a, b), roughness: 0.45, sheen: 1, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: 0.3, side: THREE.DoubleSide }))
  const whiteEnamel = M('enamelWhite', () => new THREE.MeshPhysicalMaterial({ color: '#f4f1e8', roughness: 0.08, clearcoat: 1 }))
  const cross = G('maltese', () => {
    const sh = new THREE.Shape()
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2
      const p = (r, t) => [Math.cos(a + t) * r, Math.sin(a + t) * r]
      const [x0, y0] = p(0.008, -0.35), [x1, y1] = p(0.05, -0.38), [x2, y2] = p(0.04, 0), [x3, y3] = p(0.05, 0.38), [x4, y4] = p(0.008, 0.35)
      if (i === 0) sh.moveTo(x0, y0); else sh.lineTo(x0, y0)
      sh.lineTo(x1, y1); sh.lineTo(x2, y2); sh.lineTo(x3, y3); sh.lineTo(x4, y4)
    }
    sh.closePath()
    return new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 })
  })
  return (
    <DisplayCase w={1.0} d={0.62} board={MATS.velvetBlue()} tilt={0.5}>
      <group rotation={[-Math.PI / 2, 0, 0]} scale={1.3}>
        {/* النجمة الكبرى الفضية */}
        <group position={[-0.2, -0.02, 0.01]}><Star points={8} len={0.13} metal={MATS.silver()} enamel="red" gems={[diamond, diamond]} /></group>
        {/* نجمة ذهبية بسبعة أشعة مرصعة */}
        <group position={[0.2, -0.02, 0.01]} scale={0.85}><Star points={7} len={0.12} metal={MATS.gold()} enamel="green" gems={[ruby, emerald]} /></group>
        {/* وسام صليبي معلق بشريط عنق */}
        <group position={[0, 0.14, 0.006]}>
          <mesh position={[0, 0.06, 0]} geometry={G('neckRibbon', () => { const g = new THREE.PlaneGeometry(0.05, 0.12, 4, 12); return displace(g, (v) => { v.x += Math.sign(v.x) * (v.y + 0.06) * 0.25 }) })} material={ribbonMat('#a3121e', '#1d6b3f')} />
          <mesh position={[0, 0.0, 0.004]} geometry={cross} material={whiteEnamel} />
          <mesh position={[0, 0.0, 0.012]} rotation={[Math.PI / 2, 0, 0]} material={MATS.gold()}><cylinderGeometry args={[0.016, 0.016, 0.006, 32]} /></mesh>
          <mesh position={[0, 0.0, 0.0155]} material={emerald}><icosahedronGeometry args={[0.009, 1]} /></mesh>
          {[0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.cos(i * Math.PI / 2 + Math.PI / 4) * 0.03, Math.sin(i * Math.PI / 2 + Math.PI / 4) * 0.03, 0.006]} material={MATS.gold()}><sphereGeometry args={[0.006, 12, 8]} /></mesh>)}
        </group>
        {/* صف ميداليات بأشرطة */}
        {[-0.36, -0.27, 0.27, 0.36].map((x, i) => (
          <group key={x} position={[x, 0.15, 0.004]}>
            <mesh position={[0, 0.03, 0]} material={ribbonMat(['#1d6b3f', '#a3121e', '#14306a', '#e8e2d0'][i], '#f3d27a')}><planeGeometry args={[0.04, 0.05]} /></mesh>
            <mesh position={[0, -0.015, 0.003]} rotation={[Math.PI / 2, 0, 0]} material={i % 2 ? MATS.silver() : MATS.gold()}><cylinderGeometry args={[0.022, 0.022, 0.005, 32]} /></mesh>
            <mesh position={[0, -0.015, 0.006]} material={i % 2 ? MATS.silver() : MATS.gold()}><torusGeometry args={[0.019, 0.002, 6, 32]} /></mesh>
          </group>
        ))}
        {/* شارة مستديرة صغيرة مرصعة */}
        <group position={[0, -0.13, 0.006]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={MATS.gold()}><cylinderGeometry args={[0.03, 0.03, 0.006, 40]} /></mesh>
          <mesh position={[0, 0, 0.004]} material={ruby}><icosahedronGeometry args={[0.012, 1]} /></mesh>
          {Array.from({ length: 10 }).map((_, i) => <mesh key={i} position={[Math.cos((i / 10) * Math.PI * 2) * 0.022, Math.sin((i / 10) * Math.PI * 2) * 0.022, 0.004]} material={diamond}><octahedronGeometry args={[0.004, 0]} /></mesh>)}
        </group>
      </group>
    </DisplayCase>
  )
}

/* ── الخزف الأزرق والأبيض: زهرية بغطاء، جرة زنجبيل، قارورة يقطينية، طبق ── */
function porcelainTex(kind) {
  return ctex(`porc-${kind}`, 1024, 512, (g, w, h, r) => {
    const cob = (a) => `rgba(28,52,140,${a})`
    g.fillStyle = '#f4f6f8'; g.fillRect(0, 0, w, h)
    const Y = (v) => (1 - v) * h
    const band = (v0, v1, a = 0.9) => { g.fillStyle = cob(a); g.fillRect(0, Y(v1), w, Y(v0) - Y(v1)) }
    const lineB = (v, lw = 3) => { g.fillStyle = cob(0.95); g.fillRect(0, Y(v) - lw / 2, w, lw) }
    const peony = (x, y, s) => {
      for (let k = 0; k < 3; k++) for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + k * 0.4
        g.fillStyle = cob(0.35 + k * 0.2)
        g.beginPath(); g.ellipse(x + Math.cos(a) * s * (0.55 - k * 0.15), y + Math.sin(a) * s * (0.45 - k * 0.12), s * (0.42 - k * 0.1), s * (0.26 - k * 0.06), a, 0, Math.PI * 2); g.fill()
      }
      g.fillStyle = cob(0.95); g.beginPath(); g.arc(x, y, s * 0.12, 0, Math.PI * 2); g.fill()
    }
    const leaf = (x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cob(0.75); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 0.5, -s * 0.35, s, 0); g.quadraticCurveTo(s * 0.5, s * 0.35, 0, 0); g.fill(); g.strokeStyle = '#f4f6f8'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 0.9, 0); g.stroke(); g.restore() }
    const scroll = (v0, v1, n, s) => {
      g.strokeStyle = cob(0.9); g.lineWidth = 3
      g.beginPath()
      for (let x = 0; x <= w; x += 8) { const yy = mix(Y(v0), Y(v1), 0.5 + 0.35 * Math.sin((x / w) * Math.PI * 2 * n)); x ? g.lineTo(x, yy) : g.moveTo(x, yy) }
      g.stroke()
      for (let i = 0; i < n * 2; i++) {
        const x = ((i + 0.5) / (n * 2)) * w, yy = mix(Y(v0), Y(v1), 0.5 + 0.35 * Math.sin(((i + 0.5) / (n * 2)) * Math.PI * 2 * n))
        peony(x, yy + (i % 2 ? -s * 0.2 : s * 0.2), s)
        leaf(x + s * 0.6, yy + s * 0.5, s * 0.8, 0.6); leaf(x - s * 0.6, yy - s * 0.5, s * 0.8, 3.6); leaf(x + s * 0.9, yy - s * 0.4, s * 0.6, -0.5)
      }
    }
    const petals = (v0, v1, n) => { for (let i = 0; i < n; i++) { const x = (i / n) * w, ww = w / n; g.strokeStyle = cob(0.95); g.lineWidth = 2.5; g.fillStyle = cob(0.3); g.beginPath(); g.moveTo(x + ww * 0.08, Y(v0)); g.quadraticCurveTo(x + ww * 0.05, Y(v1), x + ww / 2, Y(v1)); g.quadraticCurveTo(x + ww * 0.95, Y(v1), x + ww * 0.92, Y(v0)); g.closePath(); g.fill(); g.stroke(); g.fillStyle = cob(0.8); g.beginPath(); g.arc(x + ww / 2, mix(Y(v0), Y(v1), 0.45), ww * 0.1, 0, Math.PI * 2); g.fill() } }
    const banana = (v0, v1, n) => { for (let i = 0; i < n; i++) { const x = (i / n) * w, ww = w / n; g.fillStyle = cob(0.55); g.beginPath(); g.moveTo(x + ww * 0.1, Y(v0)); g.quadraticCurveTo(x + ww * 0.2, Y(v1) + 6, x + ww / 2, Y(v1)); g.quadraticCurveTo(x + ww * 0.8, Y(v1) + 6, x + ww * 0.9, Y(v0)); g.fill(); g.strokeStyle = '#f4f6f8'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + ww / 2, Y(v0)); g.lineTo(x + ww / 2, Y(v1) + 4); g.stroke() } }
    const ruyi = (v0, v1, n) => { for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * w, ww = w / n; g.fillStyle = cob(0.85); g.beginPath(); g.moveTo(x - ww * 0.48, Y(v1)); g.lineTo(x + ww * 0.48, Y(v1)); g.quadraticCurveTo(x + ww * 0.46, Y(v0) + 4, x + ww * 0.18, Y(v0) + 10); g.quadraticCurveTo(x, Y(v0) - 8, x - ww * 0.18, Y(v0) + 10); g.quadraticCurveTo(x - ww * 0.46, Y(v0) + 4, x - ww * 0.48, Y(v1)); g.fill(); g.fillStyle = '#f4f6f8'; g.beginPath(); g.arc(x, mix(Y(v0), Y(v1), 0.5), ww * 0.12, 0, Math.PI * 2); g.fill(); g.fillStyle = cob(0.6); g.beginPath(); g.arc(x, mix(Y(v0), Y(v1), 0.5), ww * 0.06, 0, Math.PI * 2); g.fill() } }
    const fret = (v0, v1) => { band(v0, v1, 0.9); g.strokeStyle = '#f4f6f8'; g.lineWidth = 2; const hh = Y(v0) - Y(v1); for (let x = 0; x < w; x += hh * 1.2) { g.beginPath(); g.moveTo(x, Y(v0) - hh * 0.2); g.lineTo(x, Y(v1) + hh * 0.2); g.lineTo(x + hh * 0.8, Y(v1) + hh * 0.2); g.lineTo(x + hh * 0.8, Y(v0) - hh * 0.45); g.lineTo(x + hh * 0.35, Y(v0) - hh * 0.45); g.stroke() } }

    if (kind === 'baluster') {
      fret(0.0, 0.05); lineB(0.06); petals(0.065, 0.2, 14); lineB(0.21); scroll(0.24, 0.6, 3, 34); lineB(0.63); ruyi(0.66, 0.76, 8); lineB(0.77); banana(0.79, 0.95, 16); band(0.96, 1)
    } else if (kind === 'ginger') {
      // أزهار البرقوق على الجليد المتشقق
      band(0, 1, 0.92)
      g.strokeStyle = 'rgba(170,195,240,0.9)'; g.lineWidth = 2
      for (let i = 0; i < 160; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 120, y + (r() - 0.5) * 60); g.stroke() }
      for (let i = 0; i < 46; i++) {
        const x = r() * w, y = h * 0.1 + r() * h * 0.8, s = 9 + r() * 9
        g.fillStyle = '#f4f6f8'
        for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.beginPath(); g.arc(x + Math.cos(a) * s * 0.6, y + Math.sin(a) * s * 0.6, s * 0.55, 0, Math.PI * 2); g.fill() }
        g.fillStyle = cob(0.9); g.beginPath(); g.arc(x, y, s * 0.22, 0, Math.PI * 2); g.fill()
      }
      g.strokeStyle = '#f4f6f8'; g.lineWidth = 5
      for (let i = 0; i < 6; i++) { let x = r() * w, y = h * 0.85; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 70; y -= 30 + r() * 30; g.lineTo(x, y) } g.stroke() }
      g.fillStyle = '#f4f6f8'; g.fillRect(0, Y(0.04), w, Y(0) - Y(0.04)); g.fillRect(0, 0, w, Y(0.95))
      lineB(0.045); lineB(0.95)
    } else if (kind === 'gourd') {
      band(0, 0.03); lineB(0.05); scroll(0.08, 0.5, 2, 30); lineB(0.52); petals(0.53, 0.6, 12); lineB(0.61); scroll(0.63, 0.88, 2, 22); lineB(0.9); banana(0.9, 0.99, 12)
    } else if (kind === 'lid') {
      band(0.0, 0.08); petals(0.1, 0.55, 8); lineB(0.6); band(0.85, 1)
    }
  })
}

function plateTex() {
  return ctex('porc-plate', 512, 512, (g, w, h, r) => {
    // u = الزاوية، v = نصف القطر (0 المركز → 1 الحافة)
    const cob = (a) => `rgba(28,52,140,${a})`
    g.fillStyle = '#f4f6f8'; g.fillRect(0, 0, w, h)
    const Y = (v) => (1 - v) * h
    g.fillStyle = cob(0.9); g.fillRect(0, Y(1), w, Y(0.93) - Y(1))
    for (let i = 0; i < 8; i++) {
      const x = (i / 8) * w
      g.fillStyle = cob(i % 2 ? 0.25 : 0.7); g.fillRect(x + 4, Y(0.9), w / 8 - 8, Y(0.55) - Y(0.9))
      g.strokeStyle = cob(0.95); g.lineWidth = 3; g.strokeRect(x + 4, Y(0.9), w / 8 - 8, Y(0.55) - Y(0.9))
      g.fillStyle = '#f4f6f8'; g.beginPath(); g.arc(x + w / 16, Y(0.72), 9, 0, Math.PI * 2); g.fill()
    }
    g.fillStyle = cob(0.95); g.fillRect(0, Y(0.52), w, 5)
    for (let i = 0; i < 6; i++) { const x = (i / 6) * w; g.fillStyle = cob(0.5); g.beginPath(); g.ellipse(x + 40, Y(0.3), 32, 28, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = cob(0.9); g.beginPath(); g.arc(x + 40, Y(0.3), 9, 0, Math.PI * 2); g.fill() }
    g.fillStyle = cob(0.85); g.fillRect(0, Y(0.08), w, Y(0) - Y(0.08))
  })
}

function porcMat(kind) {
  return M(`porcMat-${kind}`, () => new THREE.MeshPhysicalMaterial({ map: kind === 'plate' ? plateTex() : porcelainTex(kind), roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, side: kind === 'plate' ? THREE.DoubleSide : THREE.FrontSide }))
}

function WoodStand({ r, h = 0.05 }) {
  return (
    <group>
      <mesh geometry={lathe(`stand${r}`, [[0, 0], [r * 1.05, 0], [r * 1.1, h * 0.25], [r * 0.95, h * 0.5], [r * 1.0, h * 0.85], [r * 0.9, h], [0, h]], { seg: 48 })} material={MATS.woodDark()} />
      {[0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * r * 0.92, -0.012, Math.sin(a) * r * 0.92]} material={MATS.woodDark()}><sphereGeometry args={[r * 0.12, 12, 8]} /></mesh> })}
    </group>
  )
}

function PorcelainModel() {
  const dark = M('porcInside', () => new THREE.MeshStandardMaterial({ color: '#1a2238', roughness: 0.4 }))
  return (
    <group>
      <RBox size={[1.12, 0.06, 0.6]} r={0.02} material={MATS.woodDark()} position={[0, 0.03, 0]} />
      <RBox size={[1.08, 0.015, 0.56]} r={0.005} material={MATS.velvetBlue()} position={[0, 0.067, 0]} />
      {/* الزهرية الكبرى بغطاء */}
      <group position={[-0.02, 0.087, -0.07]}>
        <WoodStand r={0.12} />
        <group position={[0, 0.05, 0]}>
          <mesh geometry={lathe('vaseBal', [[0, 0], [0.095, 0], [0.105, 0.025], [0.118, 0.08], [0.17, 0.2], [0.188, 0.3], [0.165, 0.42], [0.1, 0.5], [0.078, 0.56], [0.088, 0.6]], { seg: 72 })} material={porcMat('baluster')} />
          <mesh position={[0, 0.595, 0]} rotation={[-Math.PI / 2, 0, 0]} material={dark}><circleGeometry args={[0.08, 32]} /></mesh>
          <mesh position={[0, 0.595, 0]} geometry={lathe('vaseBalLid', [[0.093, 0], [0.098, 0.015], [0.085, 0.04], [0.04, 0.07], [0.022, 0.08], [0.03, 0.1], [0.0, 0.115]], { seg: 48 })} material={porcMat('lid')} />
        </group>
      </group>
      {/* جرة الزنجبيل (البرقوق على الجليد) */}
      <group position={[-0.34, 0.087, 0.08]}>
        <WoodStand r={0.11} />
        <group position={[0, 0.05, 0]}>
          <mesh geometry={lathe('vaseGinger', [[0, 0], [0.1, 0], [0.11, 0.02], [0.15, 0.1], [0.163, 0.2], [0.148, 0.28], [0.1, 0.325], [0.086, 0.34]], { seg: 72 })} material={porcMat('ginger')} />
          <mesh position={[0, 0.336, 0]} geometry={lathe('vaseGingerLid', [[0.094, 0], [0.097, 0.02], [0.085, 0.05], [0.04, 0.078], [0.0, 0.082]], { seg: 48 })} material={porcMat('ginger')} />
          <mesh position={[0, 0.42, 0]} material={porcMat('lid')}><sphereGeometry args={[0.018, 20, 14]} /></mesh>
        </group>
      </group>
      {/* القارورة اليقطينية */}
      <group position={[0.3, 0.087, 0.1]}>
        <WoodStand r={0.085} />
        <group position={[0, 0.05, 0]}>
          <mesh geometry={lathe('vaseGourd', [[0, 0], [0.07, 0], [0.078, 0.02], [0.125, 0.1], [0.13, 0.16], [0.1, 0.23], [0.068, 0.265], [0.088, 0.32], [0.084, 0.38], [0.042, 0.42], [0.034, 0.45], [0.038, 0.46]], { seg: 72 })} material={porcMat('gourd')} />
          <mesh position={[0, 0.459, 0]} rotation={[-Math.PI / 2, 0, 0]} material={dark}><circleGeometry args={[0.03, 24]} /></mesh>
        </group>
      </group>
      {/* طبق كبير قائم على حامل خلفي */}
      <group position={[0.33, 0.075, -0.17]}>
        <group position={[0, 0.2, 0]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
          <mesh geometry={lathe('plate', [[0.0, 0.008], [0.08, 0.008], [0.13, 0.015], [0.15, 0.03], [0.17, 0.035], [0.175, 0.04]], { seg: 72 })} material={porcMat('plate')} />
        </group>
        <mesh position={[0, 0.1, -0.06]} rotation={[0.25, 0, 0]} material={MATS.woodDark()}><boxGeometry args={[0.018, 0.2, 0.018]} /></mesh>
        <RBox size={[0.16, 0.02, 0.06]} r={0.006} material={MATS.woodDark()} position={[0, 0.01, 0.03]} />
        <RBox size={[0.12, 0.015, 0.02]} r={0.005} material={MATS.woodDark()} position={[0, 0.03, 0.055]} />
      </group>
    </group>
  )
}

/* ── نسيج الأوبيسون: صوف فرنسي بباقة ورود في إطار مذهّب على حامل ── */
function aubussonTex(bump) {
  return ctex(`aubusson${bump ? 'b' : ''}`, 1100, 900, (g, w, h, r) => {
    const P = { cream: '#e8dcbf', cream2: '#dccdaa', brown: '#5b3a22', gold: '#b88d47', rose: '#c9566a', rose2: '#e38f98', rose3: '#8f2a3c', green: '#5f7a44', green2: '#3f5530', blue: '#7d9cb8', ochre: '#c99a4a' }
    g.fillStyle = P.brown; g.fillRect(0, 0, w, h)
    g.fillStyle = P.gold; g.fillRect(22, 22, w - 44, h - 44)
    g.fillStyle = P.brown; g.fillRect(34, 34, w - 68, h - 68)
    // حافة بزخارف أوراق الأقنثة
    g.fillStyle = P.cream2; g.fillRect(44, 44, w - 88, h - 88)
    const acanthus = (x, y, a, s) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = P.ochre; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 0.3, -s * 0.6, s * 0.9, -s * 0.5, s, 0); g.bezierCurveTo(s * 0.7, -s * 0.15, s * 0.4, s * 0.25, 0, 0); g.fill(); g.strokeStyle = P.brown; g.lineWidth = 2; g.beginPath(); g.moveTo(s * 0.1, -s * 0.05); g.quadraticCurveTo(s * 0.5, -s * 0.35, s * 0.9, -s * 0.05); g.stroke(); g.restore() }
    for (let x = 70; x < w - 70; x += 46) { acanthus(x, 70, 0, 40); acanthus(x + 23, h - 70, Math.PI, 40) }
    for (let y = 90; y < h - 70; y += 46) { acanthus(70, y + 20, -Math.PI / 2, 40); acanthus(w - 70, y, Math.PI / 2, 40) }
    g.fillStyle = P.rose3; g.fillRect(100, 100, w - 200, 6); g.fillRect(100, h - 106, w - 200, 6); g.fillRect(100, 100, 6, h - 200); g.fillRect(w - 106, 100, 6, h - 200)
    // الأرضية الكريمية
    g.fillStyle = P.cream; g.fillRect(106, 106, w - 212, h - 212)
    // ميدالية بيضاوية مركزية
    g.fillStyle = '#d9e1e3'; g.beginPath(); g.ellipse(w / 2, h / 2, 250, 200, 0, 0, Math.PI * 2); g.fill()
    g.strokeStyle = P.gold; g.lineWidth = 10; g.stroke()
    g.strokeStyle = P.rose; g.lineWidth = 3; g.beginPath(); g.ellipse(w / 2, h / 2, 236, 186, 0, 0, Math.PI * 2); g.stroke()
    const rose = (x, y, s, c1, c2, c3) => {
      g.fillStyle = c1; g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill()
      for (let k = 0; k < 4; k++) { g.strokeStyle = k % 2 ? c2 : c3; g.lineWidth = s * 0.14; g.beginPath(); g.arc(x + (r() - 0.5) * s * 0.2, y + (r() - 0.5) * s * 0.2, s * (0.85 - k * 0.2), r() * 6, r() * 6 + 3.5); g.stroke() }
      g.fillStyle = c3; g.beginPath(); g.arc(x, y, s * 0.15, 0, Math.PI * 2); g.fill()
    }
    const leaf = (x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = r() < 0.5 ? P.green : P.green2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 0.5, -s * 0.4, s, 0); g.quadraticCurveTo(s * 0.5, s * 0.4, 0, 0); g.fill(); g.strokeStyle = P.cream; g.globalAlpha = 0.5; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 0.9, 0); g.stroke(); g.globalAlpha = 1; g.restore() }
    const bouquet = (cx, cy, sc) => {
      for (let i = 0; i < 30; i++) leaf(cx + (r() - 0.5) * 260 * sc, cy + (r() - 0.5) * 180 * sc, (40 + r() * 30) * sc, r() * Math.PI * 2)
      for (let i = 0; i < 14; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 110 * sc
        const pal = [[P.rose, P.rose2, P.rose3], [P.rose2, '#f4c3c6', P.rose], ['#efe2b8', '#ffffff', P.ochre], [P.blue, '#b8cbe0', '#4e6f90']][Math.floor(r() * 4)]
        rose(cx + Math.cos(a) * d * 1.3, cy + Math.sin(a) * d, (22 + r() * 18) * sc, ...pal)
      }
    }
    bouquet(w / 2, h / 2 - 10, 1.25)
    // شريط معقود أسفل الباقة
    g.fillStyle = P.blue; g.beginPath(); g.ellipse(w / 2 - 30, h / 2 + 150, 34, 14, 0.4, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(w / 2 + 30, h / 2 + 150, 34, 14, -0.4, 0, Math.PI * 2); g.fill()
    // باقات أركان صغيرة
    for (const [x, y] of [[230, 220], [w - 230, 220], [230, h - 220], [w - 230, h - 220]]) bouquet(x, y, 0.42)
    // نسيج السداة واللحمة
    if (bump) {
      const img = g.getImageData(0, 0, w, h)
      for (let i = 0; i < w * h; i++) { const x = i % w, y = (i / w) | 0; const v = 128 + (x % 3 === 0 ? -40 : 15) + ((y % 4) < 2 ? 18 : -18) + (r() - 0.5) * 20; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v }
      g.putImageData(img, 0, 0)
    } else {
      g.globalAlpha = 0.07; g.fillStyle = '#000'; for (let x = 0; x < w; x += 3) g.fillRect(x, 0, 1, h); g.globalAlpha = 1
      const f = makeFbm(rng(6), 4, 4)
      const img = g.getImageData(0, 0, w, h)
      for (let i = 0; i < w * h; i++) { const x = i % w, y = (i / w) | 0; const fade = (f(x / w, y / h) - 0.5) * 0.25; for (let c = 0; c < 3; c++) img.data[i * 4 + c] = clamp(img.data[i * 4 + c] * (0.92 + fade) + 10, 0, 255) }
      g.putImageData(img, 0, 0)
    }
  }, { srgb: !bump })
}

function frameBarGeo(len) {
  return G(`frameBar${len}`, () => {
    // مقطع إطار مقولب (مُقوّس + حواف)
    const sh = new THREE.Shape()
    sh.moveTo(0, 0); sh.lineTo(0.11, 0); sh.lineTo(0.11, 0.02); sh.quadraticCurveTo(0.09, 0.07, 0.06, 0.065); sh.quadraticCurveTo(0.03, 0.06, 0.02, 0.035); sh.lineTo(0, 0.03); sh.closePath()
    const g = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false, curveSegments: 12 })
    g.translate(0, 0, -len / 2)
    g.computeVertexNormals()
    return g
  })
}

function TapestryModel() {
  const Wt = 1.9, Ht = 1.55, cy = 1.25
  const cloth = M('aubussonMat', () => new THREE.MeshPhysicalMaterial({ map: aubussonTex(false), bumpMap: aubussonTex(true), bumpScale: 1.5, roughness: 0.95, sheen: 0.5, sheenColor: new THREE.Color('#fff0d8'), sheenRoughness: 0.7 }))
  const clothGeom = G('aubussonCloth', () => { const g = new THREE.PlaneGeometry(Wt, Ht, 60, 50); return displace(g, (v) => { v.z = 0.006 * Math.sin(v.x * 9) * Math.cos(v.y * 4) }) })
  const Au = MATS.gold()
  return (
    <group>
      {/* حامل خشبي مذهب بقدمين */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (Wt / 2 + 0.16), 0, -0.04]}>
          <RBox size={[0.18, 0.06, 0.55]} r={0.02} material={MATS.woodDark()} position={[0, 0.03, 0]} />
          <mesh position={[0, 0.06, 0]} geometry={lathe('easelPost', [[0.045, 0], [0.05, 0.08], [0.032, 0.18], [0.04, 0.3], [0.035, 1.9], [0.05, 1.96], [0.04, 2.02]], { seg: 24 })} material={MATS.woodDark()} />
          <mesh position={[0, 2.1, 0]} geometry={lathe('easelFinial', [[0.04, 0], [0.06, 0.04], [0.03, 0.1], [0.04, 0.14], [0.0, 0.2]], { seg: 24 })} material={Au} />
        </group>
      ))}
      <RBox size={[Wt + 0.4, 0.05, 0.06]} r={0.015} material={MATS.woodDark()} position={[0, 0.4, -0.04]} />
      {/* الإطار المذهب المقولب */}
      <group position={[0, cy, 0]}>
        {[[0, Ht / 2, 0, Wt + 0.22], [0, -Ht / 2, Math.PI, Wt + 0.22], [-Wt / 2, 0, Math.PI / 2, Ht + 0.22], [Wt / 2, 0, -Math.PI / 2, Ht + 0.22]].map(([x, y, rz, len], i) => (
          <group key={i} position={[x, y, 0]} rotation={[0, 0, rz]}>
            <mesh rotation={[0, Math.PI / 2, 0]} position={[0, 0, 0]} geometry={frameBarGeo(len)} material={Au} />
          </group>
        ))}
        {/* زخارف الأركان */}
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => (
          <mesh key={`${sx}${sy}`} position={[sx * (Wt / 2 + 0.055), sy * (Ht / 2 + 0.055), 0.07]} scale={[1, 1, 0.5]} material={Au}><sphereGeometry args={[0.045, 20, 14]} /></mesh>
        ))}
        <mesh position={[0, Ht / 2 + 0.09, 0.02]} geometry={G('frameCrest', () => { const sh = new THREE.Shape(); sh.moveTo(-0.3, 0); sh.bezierCurveTo(-0.25, 0.12, -0.1, 0.08, 0, 0.2); sh.bezierCurveTo(0.1, 0.08, 0.25, 0.12, 0.3, 0); sh.closePath(); return new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 3 }) })} material={Au} />
        <mesh position={[0, 0, 0.012]} geometry={clothGeom} material={cloth} />
        <mesh position={[0, 0, -0.005]} material={MATS.woodDark()}><planeGeometry args={[Wt + 0.05, Ht + 0.05]} /></mesh>
      </group>
    </group>
  )
}

const MODELS = {
  narmer: NarmerModel, khufu: KhufuModel, scribe: ScribeModel, djoser: DjoserModel, hetepdief: HetepdiefModel,
  silverBed: SilverBedModel, carpet: CarpetModel, flyWhisks: FlyWhisksModel, medallions: MedallionsModel, porcelain: PorcelainModel, tapestry: TapestryModel,
}

export function ArtifactModel({ id }) {
  const Mdl = MODELS[id]
  return Mdl ? <Mdl /> : null
}

/* ═════════════════════════ INSPECT VIEWER ═════════════════════════ */

/* زاوية العرض الافتتاحية لكل قطعة (الأفضل لإبراز تفاصيلها) */
const VIEWS = {
  silverBed: { yaw: -0.75, pitch: 0.22 }, carpet: { yaw: 0.35, pitch: 0.75 }, flyWhisks: { yaw: 0.2, pitch: 0.5 },
  medallions: { yaw: 0.2, pitch: 0.55 }, porcelain: { yaw: 0.4, pitch: 0.2 }, tapestry: { yaw: 0.3, pitch: 0.08 },
  narmer: { yaw: 0.35, pitch: 0.1 }, khufu: { yaw: 0.45, pitch: 0.15 }, scribe: { yaw: 0.45, pitch: 0.15 },
  djoser: { yaw: 0.5, pitch: 0.15 }, hetepdief: { yaw: 0.6, pitch: 0.15 },
}

export function makeInspectCtrl(id) {
  const v = VIEWS[id] || { yaw: 0.5, pitch: 0.16 }
  return { yaw: v.yaw, pitch: v.pitch, zoom: 1, cy: v.yaw, cp: v.pitch, cz: 1, auto: true, idle: 0, home: v }
}

/* يربط السحب/العجلة/القرص (pinch) بعنصر DOM ويغيّر قيم التحكم */
export function bindInspectControls(el, ctrl) {
  const pts = new Map()
  let pinch = 0
  const down = (e) => {
    el.setPointerCapture?.(e.pointerId)
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
    ctrl.idle = performance.now()
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y) }
  }
  const move = (e) => {
    const p = pts.get(e.pointerId)
    if (!p) return
    ctrl.idle = performance.now()
    if (pts.size === 2) {
      p.x = e.clientX; p.y = e.clientY
      const [a, b] = [...pts.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      if (pinch) ctrl.zoom = clamp(ctrl.zoom * (d / pinch), 0.6, 3.2)
      pinch = d
      return
    }
    ctrl.yaw += (e.clientX - p.x) * 0.0105
    ctrl.pitch = clamp(ctrl.pitch + (e.clientY - p.y) * 0.006, -0.25, 1.1)
    p.x = e.clientX; p.y = e.clientY
  }
  const up = (e) => { pts.delete(e.pointerId); pinch = 0 }
  const wheel = (e) => { e.preventDefault(); ctrl.idle = performance.now(); ctrl.zoom = clamp(ctrl.zoom * Math.exp(-e.deltaY * 0.0012), 0.6, 3.2) }
  el.addEventListener('pointerdown', down)
  el.addEventListener('pointermove', move)
  el.addEventListener('pointerup', up)
  el.addEventListener('pointercancel', up)
  el.addEventListener('wheel', wheel, { passive: false })
  return () => {
    el.removeEventListener('pointerdown', down)
    el.removeEventListener('pointermove', move)
    el.removeEventListener('pointerup', up)
    el.removeEventListener('pointercancel', up)
    el.removeEventListener('wheel', wheel)
  }
}

export function StudioLights({ intensity = 1 }) {
  return (
    <>
      <ambientLight intensity={0.18 * intensity} />
      <spotLight position={[2.5, 5, 3.5]} angle={0.45} penumbra={0.9} intensity={60 * intensity} color="#ffe6c4" decay={2} />
      <spotLight position={[-3, 2.5, -3]} angle={0.6} penumbra={1} intensity={28 * intensity} color="#9fe3df" decay={2} />
      <directionalLight position={[-2.5, 3, 2.5]} intensity={0.8 * intensity} color="#fff3e0" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.2} color="#ffe6c2" position={[0, 4, 2]} rotation-x={Math.PI / 2.4} scale={[7, 2.5, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#ffffff" position={[-4, 1.5, 1.5]} rotation-y={Math.PI / 2} scale={[3, 4, 1]} />
        <Lightformer form="rect" intensity={0.9} color="#7fd6d1" position={[4, 1, -2]} rotation-y={-Math.PI / 2} scale={[3, 3, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#ffd9a0" position={[0, 2, -5]} scale={3} />
        <Lightformer form="rect" intensity={1.1} color="#fff4e6" position={[0, 1.2, 5]} scale={[6, 2.5, 1]} />
      </Environment>
    </>
  )
}

function stageBg() {
  return ctex('stageBg', 512, 512, (g, w, h) => {
    const gr = g.createRadialGradient(w * 0.5, h * 0.42, 10, w * 0.5, h * 0.5, w * 0.75)
    gr.addColorStop(0, '#2c241a'); gr.addColorStop(0.45, '#14130f'); gr.addColorStop(1, '#060807')
    g.fillStyle = gr; g.fillRect(0, 0, w, h)
  })
}

function shadowTex() {
  return ctex('blobShadow', 256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    gr.addColorStop(0, 'rgba(0,0,0,0.75)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr; g.fillRect(0, 0, w, h)
  })
}

/* مشهد العرض: يُرسم داخل نفس Canvas اللعبة بأولوية 1 (فيتوقف رسم العالم مؤقتًا)
   وتُزاح إسقاطية الكاميرا (setViewOffset) لتتمركز القطعة على مساحة العرض في النافذة. */
export function InspectStage({ id, rectRef, ctrl }) {
  const gl = useThree((s) => s.gl)
  const [scene] = useState(() => {
    const s = new THREE.Scene()
    s.background = stageBg()
    return s
  })
  const cam = useMemo(() => new THREE.PerspectiveCamera(28, 1, 0.01, 60), [])
  const pivot = useRef()
  const inner = useRef()
  const floor = useRef()
  const fit = useRef({ r: 1, h: 1 })

  useLayoutEffect(() => {
    const o = inner.current
    pivot.current.rotation.set(0, 0, 0)
    o.position.set(0, 0, 0)
    o.updateWorldMatrix(true, true)
    const box = new THREE.Box3().setFromObject(o)
    const c = box.getCenter(new THREE.Vector3())
    const sz = box.getSize(new THREE.Vector3())
    o.position.set(-c.x, -c.y, -c.z)
    floor.current.position.y = box.min.y - c.y + 0.002
    floor.current.scale.setScalar(Math.max(sz.x, sz.z) * 1.6)
    fit.current = { r: box.getBoundingSphere(new THREE.Sphere()).radius, h: sz.y }
  }, [id])

  useFrame((state, dt) => {
    const k = ctrl.current
    const now = performance.now()
    if (k.auto && now - k.idle > 2500) k.yaw += dt * 0.35
    const damp = 1 - Math.exp(-dt * 9)
    k.cy += (k.yaw - k.cy) * damp
    k.cp += (k.pitch - k.cp) * damp
    k.cz += (k.zoom - k.cz) * damp
    pivot.current.rotation.y = k.cy

    const W = state.size.width, H = state.size.height
    const cr = gl.domElement.getBoundingClientRect()
    const rr = rectRef.current?.getBoundingClientRect()
    const rx = rr ? rr.left - cr.left : 0, ry = rr ? rr.top - cr.top : 0
    const rw = rr ? rr.width : W, rh = rr ? rr.height : H
    const cx = rx + rw / 2, cyy = ry + rh / 2
    cam.aspect = W / H
    cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cyy, W, H)
    const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * (Math.min(rw, rh) / H) * 0.86
    const dist = fit.current.r / Math.sin(Math.atan(t)) / k.cz
    cam.position.set(0, Math.sin(k.cp) * dist, Math.cos(k.cp) * dist)
    cam.lookAt(0, 0, 0)
    cam.near = Math.max(0.01, dist - fit.current.r * 2)
    cam.far = dist + fit.current.r * 4
    cam.updateProjectionMatrix()
    gl.autoClear = true
    gl.render(scene, cam)
  }, 1)

  return createPortal(
    <>
      <StudioLights />
      <group ref={pivot}>
        <group ref={inner}>
          <ArtifactModel id={id} />
        </group>
      </group>
      <mesh ref={floor} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-1}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex()} transparent depthWrite={false} />
      </mesh>
    </>,
    scene,
  )
}
