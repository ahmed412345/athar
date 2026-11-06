import { C, mulberry } from '../data/palette'

function makeStonePattern(seed, baseRgb, topAlpha = 0.18) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const x = c.getContext('2d')
  const rnd = mulberry(seed)
  x.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`
  x.fillRect(0, 0, 256, 128)
  for (let row = 0; row < 4; row++) {
    const off = row % 2 ? 64 : 0
    for (let col = -1; col < 3; col++) {
      const bx = col * 128 + off
      const shade = 0.85 + rnd() * 0.3
      x.fillStyle = `rgba(${Math.round(baseRgb[0] * shade)},${Math.round(baseRgb[1] * shade)},${Math.round(baseRgb[2] * shade)},1)`
      x.fillRect(bx + 2, row * 32 + 2, 124, 28)
      const gr = x.createLinearGradient(0, row * 32, 0, row * 32 + 32)
      gr.addColorStop(0, `rgba(255,230,180,${topAlpha})`)
      gr.addColorStop(1, 'rgba(20,15,10,0.26)')
      x.fillStyle = gr
      x.fillRect(bx + 2, row * 32 + 2, 124, 28)
    }
  }
  for (let i = 0; i < 2200; i++) {
    const v = rnd()
    x.fillStyle = v > 0.5 ? `rgba(255,225,170,${rnd() * 0.16})` : `rgba(20,14,8,${rnd() * 0.25})`
    x.fillRect(rnd() * 256, rnd() * 128, 1 + rnd() * 2, 1 + rnd() * 1.5)
  }
  x.strokeStyle = 'rgba(30,20,10,0.35)'
  x.lineWidth = 1
  for (let i = 0; i < 14; i++) {
    x.beginPath()
    let px = rnd() * 256
    let py = rnd() * 128
    x.moveTo(px, py)
    for (let k = 0; k < 4; k++) {
      px += (rnd() - 0.5) * 18
      py += rnd() * 10
      x.lineTo(px, py)
    }
    x.stroke()
  }
  const ctx = document.createElement('canvas').getContext('2d')
  const pat = ctx.createPattern(c, 'repeat')
  try {
    pat.setTransform(new DOMMatrix().scale(0.5))
  } catch {}
  return pat
}

export function buildAssets() {
  const stoneKarnak = makeStonePattern(3, [150, 116, 76], 0.18)
  const stoneSaqqara = makeStonePattern(11, [92, 98, 112], 0.14)
  const stoneMaat = makeStonePattern(29, [132, 106, 68], 0.24)
  const light = document.createElement('canvas')
  return {
    stone: stoneKarnak,
    stones: {
      karnak: stoneKarnak,
      saqqara: stoneSaqqara,
      maat: stoneMaat,
    },
    light,
  }
}

export function drawGlyph(ctx, type, x, y, s) {
  ctx.beginPath()
  switch (type) {
    case 0:
      ctx.ellipse(x, y - s * 0.5, s * 0.2, s * 0.26, 0, 0, Math.PI * 2)
      ctx.moveTo(x, y - s * 0.24)
      ctx.lineTo(x, y + s * 0.55)
      ctx.moveTo(x - s * 0.32, y - s * 0.12)
      ctx.lineTo(x + s * 0.32, y - s * 0.12)
      break
    case 1:
      ctx.moveTo(x - s * 0.5, y)
      ctx.quadraticCurveTo(x, y - s * 0.45, x + s * 0.5, y)
      ctx.quadraticCurveTo(x, y + s * 0.35, x - s * 0.5, y)
      ctx.moveTo(x + s * 0.09, y)
      ctx.arc(x, y, s * 0.09, 0, Math.PI * 2)
      ctx.moveTo(x - s * 0.1, y + s * 0.2)
      ctx.lineTo(x - s * 0.2, y + s * 0.58)
      break
    case 2:
      ctx.moveTo(x - s * 0.5, y)
      for (let i = 1; i <= 6; i++) ctx.lineTo(x - s * 0.5 + (i * s) / 6, y + (i % 2 ? -s * 0.14 : s * 0.14))
      break
    case 3:
      ctx.moveTo(x - s * 0.4, y + s * 0.1)
      ctx.quadraticCurveTo(x - s * 0.1, y - s * 0.4, x + s * 0.2, y - s * 0.3)
      ctx.lineTo(x + s * 0.42, y - s * 0.24)
      ctx.moveTo(x + s * 0.2, y - s * 0.3)
      ctx.quadraticCurveTo(x + s * 0.1, y + s * 0.2, x - s * 0.4, y + s * 0.1)
      ctx.moveTo(x, y + s * 0.15)
      ctx.lineTo(x - s * 0.05, y + s * 0.55)
      ctx.moveTo(x + s * 0.1, y + s * 0.12)
      ctx.lineTo(x + s * 0.12, y + s * 0.55)
      break
    case 4:
      ctx.moveTo(x, y + s * 0.6)
      ctx.lineTo(x, y - s * 0.5)
      ctx.quadraticCurveTo(x + s * 0.32, y - s * 0.4, x + s * 0.1, y - s * 0.1)
      break
    case 5:
      ctx.arc(x, y, s * 0.3, 0, Math.PI * 2)
      ctx.moveTo(x + s * 0.07, y)
      ctx.arc(x, y, s * 0.07, 0, Math.PI * 2)
      break
    default:
      ctx.moveTo(x - s * 0.5, y + s * 0.3)
      ctx.bezierCurveTo(x - s * 0.2, y - s * 0.2, x + s * 0.1, y + s * 0.5, x + s * 0.4, y - s * 0.1)
      ctx.lineTo(x + s * 0.45, y - s * 0.4)
  }
  ctx.stroke()
}

export function carveGlyphs(ctx, list, L, R) {
  ctx.lineWidth = 1.6
  ctx.lineCap = 'round'
  ctx.strokeStyle = 'rgba(30,18,8,0.55)'
  for (const gl of list) if (gl.x > L && gl.x < R) drawGlyph(ctx, gl.t, gl.x, gl.y, gl.s)
  ctx.strokeStyle = 'rgba(255,225,170,0.22)'
  for (const gl of list) if (gl.x > L && gl.x < R) drawGlyph(ctx, gl.t, gl.x + 1, gl.y + 1, gl.s)
}

export function drawWingedSun(ctx, x, y, s, alpha = 1) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = C.gold
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(x + side * 9 * s, y - 3 * s)
    ctx.quadraticCurveTo(x + side * 40 * s, y - 14 * s, x + side * 74 * s, y - 8 * s)
    ctx.lineTo(x + side * 62 * s, y + 2 * s)
    ctx.quadraticCurveTo(x + side * 36 * s, y + 8 * s, x + side * 9 * s, y + 6 * s)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(80,55,30,0.6)'
    ctx.lineWidth = 0.8
    for (let i = 1; i < 6; i++) {
      ctx.beginPath()
      ctx.moveTo(x + side * (10 + i * 10) * s, y - (4 + i * 1.2) * s)
      ctx.lineTo(x + side * (12 + i * 9) * s, y + (6 - i * 0.6) * s)
      ctx.stroke()
    }
  }
  const gr = ctx.createRadialGradient(x - 3 * s, y - 3 * s, 1, x, y, 10 * s)
  gr.addColorStop(0, '#fff1d0')
  gr.addColorStop(1, '#b07a3a')
  ctx.fillStyle = gr
  ctx.beginPath()
  ctx.arc(x, y, 9 * s, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}
