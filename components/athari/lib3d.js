import * as THREE from 'three'
/* ───────────────────────── PROCEDURAL TEXTURES ───────────────────────── */

function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function hash(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}
function fill(g, s, color) { g.fillStyle = color; g.fillRect(0, 0, s, s) }
function speckle(g, s, r, n, colors, alpha, size) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * (0.3 + r())
    g.fillStyle = colors[Math.floor(r() * colors.length)]
    const z = r() * size + 0.6
    g.fillRect(r() * s, r() * s, z, z)
  }
  g.globalAlpha = 1
}
function blotch(g, s, r, n, colors, alpha, rad) {
  for (let i = 0; i < n; i++) {
    const x = r() * s, y = r() * s, rr = rad * (0.3 + r())
    const gr = g.createRadialGradient(x, y, 0, x, y, rr)
    gr.addColorStop(0, colors[Math.floor(r() * colors.length)])
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.globalAlpha = alpha * (0.4 + r())
    g.fillStyle = gr
    g.fillRect(x - rr, y - rr, rr * 2, rr * 2)
  }
  g.globalAlpha = 1
}
function masonry(g, s, r, rows, cols, joint, tints) {
  const h = s / rows, w = s / cols
  for (let row = 0; row < rows; row++) {
    const off = (row % 2) * w * 0.5
    for (let c = -1; c <= cols; c++) {
      g.globalAlpha = 0.12
      g.fillStyle = tints[Math.floor(r() * tints.length)]
      g.fillRect(c * w + off, row * h, w, h)
    }
    g.globalAlpha = 0.85
    g.fillStyle = joint
    g.fillRect(0, row * h, s, Math.max(2, s / 220))
    for (let c = 0; c <= cols; c++) g.fillRect((c * w + off) % s, row * h, Math.max(2, s / 220), h)
  }
  g.globalAlpha = 1
}
function cracks(g, s, r, n, color, width) {
  g.strokeStyle = color
  g.lineWidth = width
  for (let i = 0; i < n; i++) {
    let x = r() * s, y = r() * s, a = r() * Math.PI * 2
    g.globalAlpha = 0.35 + r() * 0.3
    g.beginPath(); g.moveTo(x, y)
    for (let k = 0; k < 14; k++) { a += (r() - 0.5) * 1.2; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y) }
    g.stroke()
  }
  g.globalAlpha = 1
}
function glyph(g, x, y, u, type) {
  g.beginPath()
  switch (type % 8) {
    case 0:
      g.ellipse(x, y, u * 0.34, u * 0.15, 0, 0, Math.PI * 2)
      g.moveTo(x + u * 0.08, y); g.arc(x, y, u * 0.08, 0, Math.PI * 2)
      break
    case 1:
      g.ellipse(x, y + u * 0.05, u * 0.22, u * 0.12, -0.3, 0, Math.PI * 2)
      g.moveTo(x + u * 0.3, y - u * 0.18); g.arc(x + u * 0.22, y - u * 0.18, u * 0.08, 0, Math.PI * 2)
      g.moveTo(x - u * 0.05, y + u * 0.15); g.lineTo(x - u * 0.1, y + u * 0.36)
      g.moveTo(x + u * 0.08, y + u * 0.15); g.lineTo(x + u * 0.06, y + u * 0.36)
      break
    case 2:
      g.ellipse(x, y - u * 0.2, u * 0.1, u * 0.14, 0, 0, Math.PI * 2)
      g.moveTo(x - u * 0.22, y); g.lineTo(x + u * 0.22, y)
      g.moveTo(x, y - u * 0.06); g.lineTo(x, y + u * 0.38)
      break
    case 3:
      g.moveTo(x - u * 0.36, y)
      for (let k = 0; k < 6; k++) g.lineTo(x - u * 0.36 + (k + 1) * u * 0.12, y + (k % 2 ? 1 : -1) * u * 0.07)
      break
    case 4:
      g.moveTo(x, y + u * 0.38); g.lineTo(x, y - u * 0.3)
      g.moveTo(x, y - u * 0.1); g.quadraticCurveTo(x + u * 0.25, y - u * 0.25, x + u * 0.08, y - u * 0.38)
      break
    case 5:
      g.arc(x, y, u * 0.22, 0, Math.PI * 2)
      g.moveTo(x + u * 0.05, y); g.arc(x, y, u * 0.05, 0, Math.PI * 2)
      break
    case 6:
      g.moveTo(x - u * 0.35, y + u * 0.1)
      g.bezierCurveTo(x - u * 0.15, y - u * 0.25, x + u * 0.05, y + u * 0.3, x + u * 0.3, y - u * 0.1)
      break
    default:
      g.arc(x, y - u * 0.26, u * 0.09, 0, Math.PI * 2)
      g.moveTo(x, y - u * 0.17); g.lineTo(x, y + u * 0.12); g.lineTo(x + u * 0.24, y + u * 0.12); g.lineTo(x + u * 0.24, y + u * 0.36)
      g.moveTo(x, y - u * 0.05); g.lineTo(x + u * 0.2, y - u * 0.02)
  }
  g.stroke()
}
function glyphGrid(g, s, r, cols, rows, dark, light, colors) {
  const cw = s / cols, rh = s / rows
  g.lineCap = 'round'
  for (let c = 0; c < cols; c++) {
    for (let row = 0; row < rows; row++) {
      const x = c * cw + cw / 2, y = row * rh + rh / 2, t = Math.floor(r() * 8)
      g.lineWidth = cw * 0.06
      if (light) { g.strokeStyle = light; glyph(g, x + 1.5, y + 1.5, Math.min(cw, rh) * 0.95, t) }
      g.strokeStyle = colors ? colors[Math.floor(r() * colors.length)] : dark
      glyph(g, x, y, Math.min(cw, rh) * 0.95, t)
    }
    if (!colors) { g.fillStyle = dark; g.globalAlpha = 0.5; g.fillRect(c * cw, 0, 2, s); g.globalAlpha = 1 }
  }
}

const PAINTERS = {
  wood: (g, s, r) => {
    fill(g, s, '#5a3d24')
    for (let i = 0; i < 180; i++) {
      const y = r() * s
      g.strokeStyle = r() > 0.5 ? '#3a2614' : '#7a5636'
      g.globalAlpha = 0.18 + r() * 0.2
      g.lineWidth = 1 + r() * 2
      g.beginPath(); g.moveTo(0, y)
      for (let x = 0; x <= s; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 3)
      g.stroke()
    }
    g.globalAlpha = 0.8; g.fillStyle = '#24160b'
    for (let k = 0; k < 4; k++) g.fillRect(0, (k * s) / 4, s, 3)
    g.globalAlpha = 1
  },
  papyrus: (g, s, r) => {
    papyrusBase(g, s, r)
    g.lineCap = 'round'
    for (let row = 0; row < 9; row++) {
      let x = s * 0.92
      const y = s * 0.1 + row * s * 0.09
      while (x > s * 0.08) {
        g.strokeStyle = x > s * 0.8 && row % 3 === 0 ? '#8f2d1b' : '#2a1c10'
        g.lineWidth = 2.2
        g.beginPath()
        const t = Math.floor(r() * 4)
        if (t === 0) { g.moveTo(x, y - 6); g.lineTo(x - 2, y + 6) }
        else if (t === 1) { g.arc(x - 4, y, 5, 0, Math.PI) }
        else if (t === 2) { g.moveTo(x, y); g.quadraticCurveTo(x - 6, y - 8, x - 10, y + 2) }
        else { g.moveTo(x, y + 4); g.lineTo(x - 9, y + 4); g.moveTo(x - 3, y - 5); g.lineTo(x - 6, y + 2) }
        g.stroke()
        x -= 9 + r() * 10
      }
    }
  },
  limestone: (g, s, r) => {
    fill(g, s, '#d9c6a2')
    blotch(g, s, r, 20, ['#c4ab82', '#ead9b8'], 0.3, s * 0.15)
    speckle(g, s, r, 9000, ['#a88d66', '#f2e4c8'], 0.25, 1.6)
  },
  halo: (g, s) => {
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = gr; g.fillRect(0, 0, s, s)
  },
  portal: (g, s) => {
    const v = g.createLinearGradient(0, s, 0, 0)
    v.addColorStop(0, 'rgba(255,255,255,0.95)'); v.addColorStop(1, 'rgba(255,255,255,0.05)')
    g.fillStyle = v; g.fillRect(0, 0, s, s)
  },
  floor: (g, s, r) => {
    fill(g, s, '#8a7a5c')
    g.strokeStyle = 'rgba(60,45,25,0.55)'; g.lineWidth = 3
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo((i * s) / 4, 0); g.lineTo((i * s) / 4, s); g.stroke()
      g.beginPath(); g.moveTo(0, (i * s) / 4); g.lineTo(s, (i * s) / 4); g.stroke()
    }
    speckle(g, s, r, 4000, ['#5a4630', '#c9b48a'], 0.2, 3)
    blotch(g, s, r, 20, ['#6b543a', '#b89a6c'], 0.25, s * 0.12)
  },
  darkFloor: (g, s, r) => {
    fill(g, s, '#3a3226')
    g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 3
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo((i * s) / 4, 0); g.lineTo((i * s) / 4, s); g.stroke()
      g.beginPath(); g.moveTo(0, (i * s) / 4); g.lineTo(s, (i * s) / 4); g.stroke()
    }
    speckle(g, s, r, 2000, ['#241d14', '#57493a'], 0.25, 2)
  },
  wall: (g, s, r) => {
    fill(g, s, '#a68b62')
    g.strokeStyle = 'rgba(80,60,30,0.5)'; g.lineWidth = 2
    for (let row = 0; row < 4; row++) {
      for (let c = 0; c < 4; c++) g.strokeRect(c * (s / 4) + (row % 2 ? s / 8 : 0) - s / 8, row * (s / 4), s / 4, s / 4)
    }
    speckle(g, s, r, 3500, ['#6e5235', '#c9ab7c'], 0.2, 3)
    blotch(g, s, r, 18, ['#8d7049', '#b89a6c'], 0.25, s * 0.12)
  },
  tile: (g, s, r) => {
    fill(g, s, '#e8e2d0')
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const cx = x * (s / 4) + s / 8, cy = y * (s / 4) + s / 8
      g.fillStyle = '#1f5fa8'
      g.beginPath(); g.moveTo(cx, cy - s * 0.094); g.lineTo(cx + s * 0.094, cy); g.lineTo(cx, cy + s * 0.094); g.lineTo(cx - s * 0.094, cy); g.closePath(); g.fill()
      g.fillStyle = '#c9a46a'; g.beginPath(); g.arc(cx, cy, s * 0.027, 0, Math.PI * 2); g.fill()
    }
    g.strokeStyle = '#7a6a45'; g.lineWidth = 2
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo((i * s) / 4, 0); g.lineTo((i * s) / 4, s); g.stroke()
      g.beginPath(); g.moveTo(0, (i * s) / 4); g.lineTo(s, (i * s) / 4); g.stroke()
    }
  },
  carpet: (g, s, r) => {
    fill(g, s, '#7e1f1f')
    g.fillStyle = '#c9a46a'; g.fillRect(s * 0.02, s * 0.04, s * 0.96, s * 0.92)
    g.fillStyle = '#7e1f1f'; g.fillRect(s * 0.043, s * 0.086, s * 0.914, s * 0.828)
    for (let i = 0; i < 4; i++) {
      const cx = s * (0.125 + i * 0.25), cy = s / 2
      g.fillStyle = '#1f4d6b'
      g.beginPath(); g.moveTo(cx, cy - s * 0.27); g.lineTo(cx + s * 0.27, cy); g.lineTo(cx, cy + s * 0.27); g.lineTo(cx - s * 0.27, cy); g.closePath(); g.fill()
      g.fillStyle = '#c9a46a'; g.beginPath(); g.arc(cx, cy, s * 0.06, 0, Math.PI * 2); g.fill()
    }
    g.strokeStyle = '#c9a46a'; g.lineWidth = 3; g.strokeRect(s * 0.06, s * 0.12, s * 0.88, s * 0.76)
  },
  tapestry: (g, s, r) => {
    fill(g, s, '#2e4a3a')
    const sx = s * 0.066, sy = s * 0.089, sw = s * 0.868, sh = s * 0.822
    const gr = g.createLinearGradient(0, sy, 0, sy + sh)
    gr.addColorStop(0, '#cfe0d8'); gr.addColorStop(0.55, '#e8e0c8'); gr.addColorStop(1, '#c2b184')
    g.fillStyle = gr; g.fillRect(sx, sy, sw, sh)
    g.fillStyle = '#7a8a4a'; g.fillRect(sx, sy + sh - s * 0.18, sw, s * 0.18)
    g.fillStyle = '#5a8ab0'; g.beginPath(); g.ellipse(sx + sw * 0.68, sy + sh - s * 0.1, s * 0.1, s * 0.03, 0, 0, Math.PI * 2); g.fill()
    const tree = (cx, cy, k) => {
      g.fillStyle = '#5a4026'; g.fillRect(cx - s * 0.008 * k, cy, s * 0.016 * k, s * 0.09 * k)
      g.fillStyle = '#2e5a34'
      g.beginPath(); g.arc(cx, cy - s * 0.016 * k, s * 0.059 * k, 0, Math.PI * 2); g.fill()
      g.beginPath(); g.arc(cx - s * 0.039 * k, cy + s * 0.016 * k, s * 0.039 * k, 0, Math.PI * 2); g.fill()
      g.beginPath(); g.arc(cx + s * 0.039 * k, cy + s * 0.016 * k, s * 0.039 * k, 0, Math.PI * 2); g.fill()
    }
    tree(sx + s * 0.14, sy + sh - s * 0.29, 0.9); tree(sx + sw - s * 0.14, sy + sh - s * 0.31, 1.05); tree(sx + sw * 0.5, sy + sh - s * 0.34, 0.7)
    g.fillStyle = '#6a4a2a'
    g.beginPath(); g.ellipse(sx + sw * 0.42, sy + sh - s * 0.23, s * 0.066, s * 0.031, 0, 0, Math.PI * 2); g.fill()
    g.beginPath(); g.arc(sx + sw * 0.42 + s * 0.074, sy + sh - s * 0.29, s * 0.02, 0, Math.PI * 2); g.fill()
    g.fillRect(sx + sw * 0.42 - s * 0.047, sy + sh - s * 0.2, s * 0.01, s * 0.068)
    g.fillRect(sx + sw * 0.42 + s * 0.027, sy + sh - s * 0.2, s * 0.01, s * 0.068)
    const fcols = ['#c65a7a', '#e8b23a', '#e8e2d0', '#a83226']
    for (let i = 0; i < 26; i++) {
      const fx = sx + s * 0.03 + r() * (sw - s * 0.06), fy = sy + sh - s * 0.146 + r() * s * 0.115
      g.fillStyle = fcols[Math.floor(r() * 4)]
      g.beginPath(); g.arc(fx, fy, s * 0.008, 0, Math.PI * 2); g.fill()
    }
    g.fillStyle = '#d8b25e'; g.beginPath(); g.arc(sx + sw / 2, sy + s * 0.11, s * 0.043, 0, Math.PI * 2); g.fill()
    g.fillStyle = '#a83226'; g.beginPath(); g.arc(sx + sw / 2, sy + s * 0.11, s * 0.025, 0, Math.PI * 2); g.fill()
    g.strokeStyle = '#c9a46a'; g.lineWidth = 4; g.strokeRect(sx - s * 0.008, sy - s * 0.01, sw + s * 0.016, sh + s * 0.021)
    const rose = (cx, cy) => {
      g.fillStyle = '#c65a7a'
      for (let p = 0; p < 5; p++) { const a = (p * Math.PI * 2) / 5; g.beginPath(); g.arc(cx + Math.cos(a) * s * 0.014, cy + Math.sin(a) * s * 0.014, s * 0.012, 0, Math.PI * 2); g.fill() }
      g.fillStyle = '#e8b23a'; g.beginPath(); g.arc(cx, cy, s * 0.008, 0, Math.PI * 2); g.fill()
    }
    for (let rx = s * 0.1; rx < s - s * 0.08; rx += s * 0.125) { rose(rx, s * 0.033); rose(rx, s - s * 0.033) }
    for (let ry = s * 0.14; ry < s - s * 0.12; ry += s * 0.125) { rose(s * 0.033, ry); rose(s - s * 0.033, ry) }
  },
  qashqai: (g, s, r) => {
    const diamond = (cx, cy, k) => { g.beginPath(); g.moveTo(cx, cy - k); g.lineTo(cx + k, cy); g.lineTo(cx, cy + k); g.lineTo(cx - k, cy); g.closePath(); g.fill() }
    fill(g, s, '#7e1f1f')
    g.fillStyle = '#e8dcc0'; g.fillRect(s * 0.016, s * 0.025, s * 0.968, s * 0.95)
    g.fillStyle = '#1f4d6b'; g.fillRect(s * 0.039, s * 0.062, s * 0.922, s * 0.875)
    g.fillStyle = '#7e1f1f'; g.fillRect(s * 0.066, s * 0.106, s * 0.868, s * 0.788)
    g.fillStyle = '#e8dcc0'
    for (let x = s * 0.078; x < s - s * 0.06; x += s * 0.055) { diamond(x, s * 0.084, s * 0.018); diamond(x, s - s * 0.084, s * 0.018) }
    for (let y = s * 0.125; y < s - s * 0.09; y += s * 0.087) { diamond(s * 0.053, y, s * 0.018); diamond(s - s * 0.053, y, s * 0.018) }
    const cols = ['#c9a46a', '#1f4d6b', '#e8dcc0', '#2e4a3a']
    for (let row = 0; row < 4; row++) for (let c = 0; c < 7; c++) {
      const cx = s * 0.137 + c * s * 0.121, cy = s * 0.219 + row * s * 0.181
      g.fillStyle = cols[(row + c) % 4]; diamond(cx, cy, s * 0.031)
      g.fillStyle = '#7e1f1f'; diamond(cx, cy, s * 0.016)
      g.fillStyle = cols[(row * 2 + c) % 4]; diamond(cx, cy, s * 0.008)
    }
    g.fillStyle = '#c9a46a'; diamond(s / 2, s / 2, s * 0.102)
    g.fillStyle = '#1f4d6b'; diamond(s / 2, s / 2, s * 0.074)
    g.fillStyle = '#e8dcc0'; diamond(s / 2, s / 2, s * 0.047)
    g.fillStyle = '#7e1f1f'; diamond(s / 2, s / 2, s * 0.023)
  },
  porcelainBlue: (g, s, r) => {
    fill(g, s, '#f4f6f8')
    const blue = '#1f4d8a', blue2 = '#2f6db3'
    g.fillStyle = blue; g.fillRect(0, s * 0.055, s, s * 0.039); g.fillRect(0, s - s * 0.094, s, s * 0.039)
    g.fillStyle = blue2; g.fillRect(0, s * 0.109, s, s * 0.012); g.fillRect(0, s - s * 0.121, s, s * 0.012)
    const flower = (cx, cy, k) => {
      g.fillStyle = blue
      for (let p = 0; p < 6; p++) {
        const a = (p * Math.PI) / 3
        g.beginPath(); g.ellipse(cx + Math.cos(a) * k, cy + Math.sin(a) * k, k * 0.55, k * 0.3, a, 0, Math.PI * 2); g.fill()
      }
      g.fillStyle = '#f4f6f8'; g.beginPath(); g.arc(cx, cy, k * 0.28, 0, Math.PI * 2); g.fill()
      g.fillStyle = blue; g.beginPath(); g.arc(cx, cy, k * 0.14, 0, Math.PI * 2); g.fill()
      g.fillStyle = blue2
      g.beginPath(); g.ellipse(cx - k * 1.3, cy + k * 0.5, k * 0.5, k * 0.22, -0.6, 0, Math.PI * 2); g.fill()
      g.beginPath(); g.ellipse(cx + k * 1.3, cy + k * 0.5, k * 0.5, k * 0.22, 0.6, 0, Math.PI * 2); g.fill()
    }
    for (let i = 0; i < 4; i++) flower(s * (0.125 + i * 0.25), s / 2, s * 0.051)
    g.strokeStyle = blue2; g.lineWidth = 2
    for (let i = 0; i < 4; i++) {
      const x = s * (0.25 + i * 0.25)
      g.beginPath(); g.moveTo(x - s * 0.039, s / 2 - s * 0.156); g.quadraticCurveTo(x, s / 2 - s * 0.234, x + s * 0.039, s / 2 - s * 0.156); g.stroke()
    }
  },
  narmerFront: (g, s, r) => {
    const u = s / 512, v = s / 640
    const gr = g.createLinearGradient(0, 0, 0, s)
    gr.addColorStop(0, '#55703f'); gr.addColorStop(0.5, '#4a6741'); gr.addColorStop(1, '#3d5734')
    g.fillStyle = gr; g.fillRect(0, 0, s, s)
    speckle(g, s, r, 800, ['#1a2412', '#dcebc8'], 0.12, 2)
    const carve = '#7fae62', dark = '#2c3d24', gold = '#c9a46a'
    g.strokeStyle = gold; g.lineWidth = 3; g.strokeRect(14 * u, 14 * v, s - 28 * u, s - 28 * v)
    g.strokeStyle = dark; g.lineWidth = 1; g.strokeRect(20 * u, 20 * v, s - 40 * u, s - 40 * v)
    const cowHead = (cx, cy, k) => {
      g.fillStyle = carve
      g.beginPath(); g.arc(cx, cy, 26 * k, 0, Math.PI * 2); g.fill()
      g.strokeStyle = dark; g.lineWidth = 2
      g.beginPath(); g.arc(cx - 26 * k, cy - 18 * k, 16 * k, Math.PI * 0.9, Math.PI * 1.9); g.stroke()
      g.beginPath(); g.arc(cx + 26 * k, cy - 18 * k, 16 * k, Math.PI * 1.1, Math.PI * 2.1); g.stroke()
      g.fillStyle = dark
      g.beginPath(); g.arc(cx - 9 * k, cy - 3 * k, 3.5 * k, 0, Math.PI * 2); g.fill()
      g.beginPath(); g.arc(cx + 9 * k, cy - 3 * k, 3.5 * k, 0, Math.PI * 2); g.fill()
      g.fillStyle = gold; g.beginPath(); g.arc(cx, cy + 12 * k, 4 * k, 0, Math.PI * 2); g.fill()
    }
    cowHead(92 * u, 86 * v, u); cowHead(s - 92 * u, 86 * v, u)
    g.fillStyle = carve; g.fillRect(s / 2 - 52 * u, 48 * v, 104 * u, 72 * v)
    g.strokeStyle = dark; g.lineWidth = 2; g.strokeRect(s / 2 - 52 * u, 48 * v, 104 * u, 72 * v)
    g.beginPath()
    for (let i = 0; i < 5; i++) { const x = s / 2 - 52 * u + i * 26 * u; g.moveTo(x, 48 * v); g.lineTo(x, 120 * v) }
    g.stroke()
    g.fillStyle = gold
    g.beginPath(); g.moveTo(s / 2, 22 * v); g.lineTo(s / 2 + 12 * u, 44 * v); g.lineTo(s / 2 - 12 * u, 44 * v); g.closePath(); g.fill()
    const kingFigure = (cx, cy, k) => {
      g.save(); g.translate(cx, cy); g.scale(k, k)
      g.fillStyle = carve
      g.beginPath(); g.moveTo(-14, 40); g.lineTo(14, 40); g.lineTo(10, -60); g.lineTo(-10, -60); g.closePath(); g.fill()
      g.beginPath(); g.arc(0, -78, 16, 0, Math.PI * 2); g.fill()
      g.beginPath(); g.moveTo(-10, -88); g.lineTo(0, -128); g.lineTo(10, -88); g.closePath(); g.fill()
      g.strokeStyle = carve; g.lineWidth = 11
      g.beginPath(); g.moveTo(6, -40); g.lineTo(44, -108); g.stroke()
      g.fillStyle = gold; g.beginPath(); g.arc(48, -112, 10, 0, Math.PI * 2); g.fill()
      g.strokeStyle = carve
      g.beginPath(); g.moveTo(-6, -30); g.lineTo(-40, 10); g.stroke()
      g.restore()
    }
    kingFigure(s / 2 - 30 * u, 300 * v, 1.15 * u)
    g.fillStyle = dark
    g.beginPath(); g.arc(s / 2 + 120 * u, 330 * v, 14 * u, 0, Math.PI * 2); g.fill()
    g.beginPath(); g.moveTo(s / 2 + 100 * u, 344 * v); g.lineTo(s / 2 + 150 * u, 344 * v); g.lineTo(s / 2 + 138 * u, 392 * v); g.lineTo(s / 2 + 104 * u, 392 * v); g.closePath(); g.fill()
    const serpopard = (cx, cy, k, flip) => {
      g.save(); g.translate(cx, cy); g.scale(flip ? -k : k, k)
      g.fillStyle = carve
      g.beginPath(); g.ellipse(0, 0, 70 * u, 26 * v, 0, 0, Math.PI * 2); g.fill()
      g.beginPath(); g.arc(58 * u, -8 * v, 16 * u, 0, Math.PI * 2); g.fill()
      g.fillStyle = dark
      for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(-50 * u + i * 18 * u, -8 * v + (i % 2 ? 6 : -6) * v, 4 * u, 0, Math.PI * 2); g.fill() }
      g.restore()
    }
    serpopard(120 * u, 500 * v, u, 1); serpopard(s - 120 * u, 500 * v, u, -1)
    g.strokeStyle = carve; g.lineWidth = 14 * u
    g.beginPath(); g.moveTo(178 * u, 486 * v); g.quadraticCurveTo(s / 2, 420 * v, s / 2 - 40 * u, 470 * v); g.stroke()
    g.beginPath(); g.moveTo(s - 178 * u, 486 * v); g.quadraticCurveTo(s / 2, 420 * v, s / 2 + 40 * u, 470 * v); g.stroke()
    g.fillStyle = '#24331d'; g.beginPath(); g.arc(s / 2, 470 * v, 34 * u, 0, Math.PI * 2); g.fill()
    g.strokeStyle = gold; g.lineWidth = 3; g.beginPath(); g.arc(s / 2, 470 * v, 34 * u, 0, Math.PI * 2); g.stroke()
    g.fillStyle = carve
    for (let i = 0; i < 10; i++) { g.fillRect(30 * u + i * 46 * u, s - 40 * v, 14 * u, 18 * v); g.beginPath(); g.arc(30 * u + i * 46 * u + 7 * u, s - 52 * v, 5 * u, 0, Math.PI * 2); g.fill() }
  },
  narmerBack: (g, s, r) => {
    const u = s / 512, v = s / 640
    const gr = g.createLinearGradient(0, 0, 0, s)
    gr.addColorStop(0, '#55703f'); gr.addColorStop(0.5, '#4a6741'); gr.addColorStop(1, '#3d5734')
    g.fillStyle = gr; g.fillRect(0, 0, s, s)
    speckle(g, s, r, 800, ['#1a2412', '#dcebc8'], 0.12, 2)
    const carve = '#7fae62', dark = '#2c3d24', gold = '#c9a46a'
    g.strokeStyle = gold; g.lineWidth = 3; g.strokeRect(14 * u, 14 * v, s - 28 * u, s - 28 * v)
    g.strokeStyle = dark; g.lineWidth = 1; g.strokeRect(20 * u, 20 * v, s - 40 * u, s - 40 * v)
    for (let i = 0; i < 4; i++) {
      const x = (80 + i * 110) * u
      g.strokeStyle = carve; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 180 * v); g.lineTo(x, 340 * v); g.stroke()
      g.fillStyle = gold; g.beginPath(); g.arc(x, 165 * v, 16 * u, 0, Math.PI * 2); g.fill()
      g.fillStyle = dark; g.beginPath(); g.arc(x, 165 * v, 7 * u, 0, Math.PI * 2); g.fill()
    }
    g.fillStyle = carve
    g.beginPath(); g.ellipse(s / 2, 430 * v, 90 * u, 40 * v, 0, 0, Math.PI * 2); g.fill()
    g.beginPath(); g.arc(s / 2 + 80 * u, 405 * v, 22 * u, 0, Math.PI * 2); g.fill()
    g.strokeStyle = dark; g.lineWidth = 4
    g.beginPath(); g.moveTo(s / 2 + 70 * u, 388 * v); g.quadraticCurveTo(s / 2 + 95 * u, 360 * v, s / 2 + 115 * u, 375 * v); g.stroke()
    g.fillStyle = '#2c3d24'; g.fillRect(s / 2 - 140 * u, 480 * v, 280 * u, 70 * v)
    for (let i = 0; i < 7; i++) g.fillRect(s / 2 - 140 * u + i * 42 * u, 462 * v, 24 * u, 20 * v)
    g.fillStyle = dark; g.beginPath(); g.arc(s / 2 + 60 * u, 560 * v, 14 * u, 0, Math.PI * 2); g.fill()
    g.fillRect(s / 2 + 20 * u, 570 * v, 110 * u, 16 * v)
    for (let i = 0; i < 5; i++) { g.fillStyle = carve; g.beginPath(); g.arc((70 + i * 90) * u, 600 * v, 12 * u, 0, Math.PI * 2); g.fill() }
  },
  serekh: (g, s, r) => {
    fill(g, s, '#e9d9b4')
    g.strokeStyle = '#8a6a3a'; g.lineWidth = 3; g.strokeRect(s * 0.062, s * 0.2, s * 0.875, s * 0.73)
    g.lineWidth = 2
    for (let i = 1; i < 5; i++) { const x = s * (0.062 + i * 0.175); g.beginPath(); g.moveTo(x, s * 0.2); g.lineTo(x, s * 0.94); g.stroke() }
    g.fillStyle = '#c9a46a'
    g.beginPath(); g.moveTo(s / 2, s * 0.016); g.lineTo(s / 2 + s * 0.094, s * 0.188); g.lineTo(s / 2 - s * 0.094, s * 0.188); g.closePath(); g.fill()
    g.fillStyle = '#8a6a3a'; g.beginPath(); g.arc(s / 2, s * 0.094, s * 0.031, 0, Math.PI * 2); g.fill()
  },
  bedCarve: (g, s, r) => {
    fill(g, s, '#c8ccd8')
    g.strokeStyle = '#9aa0b0'; g.lineWidth = 3
    for (let x = 0; x <= s; x += s / 8) {
      g.beginPath(); g.arc(x, s / 2, s * 0.133, 0, Math.PI * 2); g.stroke()
      g.beginPath(); g.arc(x + s / 16, s / 2, s * 0.133, 0, Math.PI * 2); g.stroke()
    }
    g.strokeStyle = '#c9a46a'; g.lineWidth = 2
    for (let x = 0; x <= s; x += s / 8) { g.beginPath(); g.arc(x, s / 2, s * 0.078, 0, Math.PI * 2); g.stroke() }
    g.fillStyle = '#c9a46a'
    for (let x = s / 16; x < s; x += s / 8) { g.beginPath(); g.arc(x, s / 2, s * 0.02, 0, Math.PI * 2); g.fill() }
  },
  silk: (g, s, r) => {
    fill(g, s, '#e8e0cc')
    g.strokeStyle = 'rgba(180,160,110,0.5)'; g.lineWidth = 2
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const cx = x * (s / 4) + s / 8, cy = y * (s / 4) + s / 8
      g.beginPath(); g.moveTo(cx, cy - s * 0.094); g.lineTo(cx + s * 0.094, cy); g.lineTo(cx, cy + s * 0.094); g.lineTo(cx - s * 0.094, cy); g.closePath(); g.stroke()
      g.fillStyle = 'rgba(180,160,110,0.5)'; g.beginPath(); g.arc(cx, cy, s * 0.016, 0, Math.PI * 2); g.fill()
    }
  },
  whiskHair: (g, s, r) => {
    fill(g, s, '#e8e0cc')
    const cols = ['#c9b98a', '#ffffff', '#d4af37', '#b8a06a']
    for (let i = 0; i < 170; i++) {
      const x = r() * s
      g.strokeStyle = cols[Math.floor(r() * 4)]
      g.lineWidth = 1 + r() * 1.5
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() * 10 - 5), s); g.stroke()
    }
  },
  graniteTex: (g, s, r) => {
    fill(g, s, '#7a2f24')
    const cols = ['#e8dcc8', '#1a1210', '#c9a46a', '#5a1f18', '#f0e6d0']
    for (let k = 0; k < 2600; k++) {
      g.fillStyle = cols[Math.floor(r() * cols.length)]
      g.globalAlpha = 0.25 + r() * 0.5
      const z = 1 + r() * 2
      g.fillRect(r() * s, r() * s, z, z)
    }
    g.globalAlpha = 1
  },
  collar: (g, s, r) => {
    fill(g, s, '#e8dcc0')
    const cols = ['#1f5fa8', '#d4af37', '#a83226', '#14b8a6', '#e8e2d0']
    let bi = 0
    for (let row = 0; row < 4; row++) {
      const y = s * (0.14 + row * 0.22)
      for (let x = s * 0.03; x < s - s * 0.03; x += s * 0.07) {
        const cx = x + (row % 2 ? s * 0.035 : 0)
        g.fillStyle = cols[bi % cols.length]; bi++
        g.beginPath(); g.arc(cx, y, s * 0.027, 0, Math.PI * 2); g.fill()
        g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.arc(cx + s * 0.008, y + s * 0.008, s * 0.008, 0, Math.PI * 2); g.fill()
      }
    }
  },
  nemesV: (g, s) => {
    const n = 8
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#1f4d8a' : '#d4af37'; g.fillRect((i * s) / n, 0, s / n, s) }
    g.fillStyle = 'rgba(0,0,0,0.18)'
    for (let i = 0; i < n; i++) g.fillRect((i * s) / n, 0, 3, s)
  },
}

function stripes(g, s, colors) {
  const n = 12
  for (let i = 0; i < n; i++) { g.fillStyle = colors[i % colors.length]; g.fillRect((i * s) / n, 0, s / n, s) }
  g.globalAlpha = 0.08; g.fillStyle = '#000'
  for (let y = 0; y < s; y += 4) g.fillRect(0, y, s, 1)
  g.globalAlpha = 1
}
function papyrusBase(g, s, r) {
  fill(g, s, '#d8bf88')
  g.globalAlpha = 0.12
  for (let i = 0; i < 160; i++) { g.fillStyle = r() > 0.5 ? '#a68a55' : '#f0dcae'; g.fillRect(0, r() * s, s, 1 + r() * 2); g.fillRect(r() * s, 0, 1 + r() * 2, s) }
  g.globalAlpha = 1
}
const TEX = new Map()
function getTex(key) {
  if (TEX.has(key)) return TEX.get(key)
  const size = ['halo', 'portal'].includes(key) ? 256 : 512
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  PAINTERS[key](g, size, rng(hash(key)))
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  TEX.set(key, tex)
  return tex
}

/* ───────────────────────── GEOMETRY HELPERS ───────────────────────── */

const GEO = new Map()
function boxGeo(w, h, d, t = 2) {
  const key = `b${w}|${h}|${d}|${t}`
  if (GEO.has(key)) return GEO.get(key)
  const g = new THREE.BoxGeometry(w, h, d)
  const uv = g.attributes.uv
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
    const k = f * 4 + i
    uv.setXY(k, (uv.getX(k) * dims[f][0]) / t, (uv.getY(k) * dims[f][1]) / t)
  }
  GEO.set(key, g)
  return g
}
function planeGeo(w, h, t = 2) {
  const key = `p${w}|${h}|${t}`
  if (GEO.has(key)) return GEO.get(key)
  const g = new THREE.PlaneGeometry(w, h)
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / t, (uv.getY(i) * h) / t)
  GEO.set(key, g)
  return g
}
function cylGeo(rt, rb, h, t = 2, seg = 32) {
  const key = `c${rt}|${rb}|${h}|${t}|${seg}`
  if (GEO.has(key)) return GEO.get(key)
  const g = new THREE.CylinderGeometry(rt, rb, h, seg)
  const uv = g.attributes.uv
  const circ = 2 * Math.PI * Math.max(rt, rb)
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * circ) / t, (uv.getY(i) * h) / t)
  GEO.set(key, g)
  return g
}
function latheGeo(key, pts, seg = 48) {
  if (GEO.has(key)) return GEO.get(key)
  const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg)
  GEO.set(key, g)
  return g
}

export { rng, hash, fill, speckle, blotch, masonry, cracks, glyph, glyphGrid, PAINTERS, getTex, boxGeo, planeGeo, cylGeo, latheGeo }
