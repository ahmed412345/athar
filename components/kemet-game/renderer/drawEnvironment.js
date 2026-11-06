import { C, G } from '../data/palette'
import { ARTIFACTS } from '../data/artifacts'
import { drawGlyph, carveGlyphs, drawWingedSun } from './assetsBuilder'

export function drawFar(ctx, img, camX, vw, vh, alpha, fallbackTop) {
  ctx.globalAlpha = alpha
  if (!img) {
    const gr = ctx.createLinearGradient(0, 0, 0, vh)
    gr.addColorStop(0, fallbackTop)
    gr.addColorStop(1, C.black)
    ctx.fillStyle = gr
    ctx.fillRect(0, 0, vw, vh)
    ctx.globalAlpha = 1
    return
  }
  const h = vh
  const w = img.width * (h / img.height)
  const off = (camX * 0.16) % (w * 2)
  let i = 0
  for (let x = -off; x < vw; x += w, i++) {
    if (i % 2 === 1) {
      ctx.save()
      ctx.translate(x + w, 0)
      ctx.scale(-1, 1)
      ctx.drawImage(img, 0, 0, w, h)
      ctx.restore()
    } else ctx.drawImage(img, x, 0, w, h)
  }
  ctx.globalAlpha = 1
}

export function drawMidColumn(ctx, x, theme = 'karnak') {
  const w = 54
  const gr = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0)
  if (theme === 'saqqara') {
    gr.addColorStop(0, '#1e242e')
    gr.addColorStop(0.35, '#3b475c')
    gr.addColorStop(1, '#0d1016')
  } else if (theme === 'maat') {
    gr.addColorStop(0, '#3a2b18')
    gr.addColorStop(0.35, '#8c6b3f')
    gr.addColorStop(1, '#140f08')
  } else {
    gr.addColorStop(0, '#3d2e1f')
    gr.addColorStop(0.35, '#6b5236')
    gr.addColorStop(1, '#17120c')
  }
  ctx.fillStyle = gr
  ctx.fillRect(x - w / 2, 118, w, 312)
  ctx.beginPath()
  ctx.moveTo(x - w / 2, 120)
  ctx.lineTo(x - w / 2 - 15, 80)
  ctx.lineTo(x + w / 2 + 15, 80)
  ctx.lineTo(x + w / 2, 120)
  ctx.fill()
  ctx.fillRect(x - w / 2 - 17, 68, w + 34, 12)
  ctx.fillRect(x - w / 2 - 8, 418, w + 16, 14)
  ctx.fillStyle = 'rgba(5,7,7,0.4)'
  for (const yy of [150, 196, 330, 372]) ctx.fillRect(x - w / 2, yy, w, 3)
}

export function drawBlock(ctx, s, stonePat, L, R) {
  if (s.kind === 'ceiling') {
    ctx.fillStyle = stonePat
    ctx.fillRect(s.x, s.y, s.w, s.h)
    ctx.fillStyle = 'rgba(8,10,9,0.62)'
    ctx.fillRect(s.x, s.y, s.w, s.h)
    ctx.fillStyle = 'rgba(197,160,106,0.35)'
    ctx.fillRect(s.x, s.y + s.h - 4, s.w, 2)
    const gr = ctx.createLinearGradient(0, s.y + s.h, 0, s.y + s.h + 30)
    gr.addColorStop(0, 'rgba(5,7,7,0.55)')
    gr.addColorStop(1, 'rgba(5,7,7,0)')
    ctx.fillStyle = gr
    ctx.fillRect(s.x, s.y + s.h, s.w, 30)
    return
  }
  ctx.fillStyle = 'rgba(5,7,7,0.35)'
  ctx.fillRect(s.x + 10, s.y - 6, s.w, 10)
  ctx.fillStyle = stonePat
  ctx.fillRect(s.x, s.y, s.w, s.h)
  const gr = ctx.createLinearGradient(0, s.y, 0, s.y + Math.min(s.h, 170))
  gr.addColorStop(0, 'rgba(255,214,150,0.10)')
  gr.addColorStop(1, 'rgba(5,7,7,0.58)')
  ctx.fillStyle = gr
  ctx.fillRect(s.x, s.y, s.w, s.h)
  const sg = ctx.createLinearGradient(0, s.y, 0, s.y + 12)
  sg.addColorStop(0, 'rgba(245,215,165,0.55)')
  sg.addColorStop(1, 'rgba(245,215,165,0.12)')
  ctx.fillStyle = sg
  ctx.fillRect(s.x, s.y, s.w, 12)
  ctx.fillStyle = 'rgba(5,7,7,0.4)'
  ctx.fillRect(s.x, s.y + 12, s.w, 2)
  ctx.fillRect(s.x + s.w - 4, s.y, 4, s.h)
  ctx.fillStyle = 'rgba(255,220,160,0.14)'
  ctx.fillRect(s.x, s.y, 3, s.h)
  if (s.y === G && s.w >= 200) {
    ctx.fillStyle = 'rgba(197,160,106,0.28)'
    ctx.fillRect(s.x, s.y + 34, s.w, 2)
    ctx.fillRect(s.x, s.y + 82, s.w, 2)
  }
  if (s.glyphs && s.glyphs.length) carveGlyphs(ctx, s.glyphs, L, R)
}

export function drawLedge(ctx, l, stonePat, isSecret = false, visionActive = false) {
  ctx.save()
  if (isSecret) {
    ctx.globalAlpha = visionActive ? 0.92 : 0.16
  }
  ctx.fillStyle = 'rgba(5,7,7,0.3)'
  ctx.fillRect(l.x + 8, l.y - 4, l.w, 8)
  ctx.fillStyle = stonePat
  ctx.beginPath()
  ctx.moveTo(l.x, l.y)
  ctx.lineTo(l.x + l.w, l.y)
  ctx.lineTo(l.x + l.w, l.y + 16)
  ctx.lineTo(l.x + l.w - 14, l.y + 30)
  ctx.lineTo(l.x + l.w * 0.55, l.y + 24)
  ctx.lineTo(l.x + l.w * 0.3, l.y + 32)
  ctx.lineTo(l.x + 12, l.y + 22)
  ctx.lineTo(l.x, l.y + 16)
  ctx.closePath()
  ctx.fill()
  const gr = ctx.createLinearGradient(0, l.y, 0, l.y + 32)
  gr.addColorStop(0, isSecret ? 'rgba(22,166,160,0.35)' : 'rgba(255,214,150,0.1)')
  gr.addColorStop(1, 'rgba(5,7,7,0.7)')
  ctx.fillStyle = gr
  ctx.fill()
  ctx.fillStyle = isSecret ? C.turquoise : 'rgba(245,215,165,0.5)'
  ctx.fillRect(l.x, l.y, l.w, 6)
  ctx.restore()
}

export function drawMover(ctx, m, stonePat, vt, frozen = false) {
  ctx.globalCompositeOperation = 'lighter'
  const gl = ctx.createRadialGradient(m.x + m.w / 2, m.y + 26, 2, m.x + m.w / 2, m.y + 26, 50)
  gl.addColorStop(0, frozen ? 'rgba(224,189,134,0.55)' : 'rgba(22,166,160,0.35)')
  gl.addColorStop(1, 'rgba(22,166,160,0)')
  ctx.fillStyle = gl
  ctx.fillRect(m.x - 20, m.y - 20, m.w + 40, 100)
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = stonePat
  ctx.fillRect(m.x, m.y, m.w, 18)
  ctx.beginPath()
  ctx.moveTo(m.x + 6, m.y + 18)
  ctx.lineTo(m.x + m.w - 6, m.y + 18)
  ctx.lineTo(m.x + m.w / 2 + 16, m.y + 30)
  ctx.lineTo(m.x + m.w / 2 - 16, m.y + 30)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = 'rgba(5,7,7,0.45)'
  ctx.fillRect(m.x, m.y + 8, m.w, 10)
  ctx.fillStyle = 'rgba(245,215,165,0.55)'
  ctx.fillRect(m.x, m.y, m.w, 5)
  ctx.fillStyle = frozen ? C.champagne : `rgba(22,166,160,${0.6 + Math.sin(vt * 3) * 0.25})`
  ctx.fillRect(m.x + 10, m.y + 11, m.w - 20, 2)
  ctx.beginPath()
  ctx.arc(m.x + m.w / 2, m.y + 24, 3, 0, Math.PI * 2)
  ctx.fill()
}

export function drawCrumbling(ctx, c, stonePat, vt) {
  if (c.state === 'broken') {
    // Draw faint outline of where it will reform
    ctx.strokeStyle = 'rgba(197,160,106,0.22)'
    ctx.setLineDash([4, 4])
    ctx.strokeRect(c.x, c.y, c.w, 16)
    ctx.setLineDash([])
    return
  }
  const jx = c.state === 'shaking' ? (Math.random() - 0.5) * 4 : 0
  const jy = c.state === 'shaking' ? (Math.random() - 0.5) * 3 : 0
  ctx.save()
  ctx.translate(jx, jy)
  ctx.fillStyle = stonePat
  ctx.fillRect(c.x, c.y, c.w, 18)
  ctx.fillStyle = 'rgba(212,90,74,0.35)'
  ctx.fillRect(c.x, c.y, c.w, 4)
  // Cracks
  ctx.strokeStyle = 'rgba(15,10,5,0.85)'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(c.x + c.w * 0.3, c.y)
  ctx.lineTo(c.x + c.w * 0.36, c.y + 10)
  ctx.lineTo(c.x + c.w * 0.28, c.y + 18)
  ctx.moveTo(c.x + c.w * 0.68, c.y)
  ctx.lineTo(c.x + c.w * 0.62, c.y + 11)
  ctx.lineTo(c.x + c.w * 0.72, c.y + 18)
  ctx.stroke()
  ctx.restore()
}

export function drawWindDraft(ctx, wd, vt) {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const gr = ctx.createLinearGradient(0, wd.y + wd.h, 0, wd.y)
  gr.addColorStop(0, 'rgba(224,189,134,0.20)')
  gr.addColorStop(0.5, 'rgba(22,166,160,0.14)')
  gr.addColorStop(1, 'rgba(22,166,160,0)')
  ctx.fillStyle = gr
  ctx.fillRect(wd.x, wd.y, wd.w, wd.h)

  // Rising wind streaks
  ctx.strokeStyle = 'rgba(224,189,134,0.35)'
  ctx.lineWidth = 1.4
  for (let i = 0; i < 5; i++) {
    const prog = (vt * 1.4 + i * 0.2) % 1
    const sx = wd.x + 12 + ((i * 19) % (wd.w - 24)) + Math.sin(vt * 4 + i) * 5
    const sy = wd.y + wd.h - prog * wd.h
    ctx.beginPath()
    ctx.moveTo(sx, sy)
    ctx.lineTo(sx, sy - 26)
    ctx.stroke()
  }
  ctx.restore()
}

export function drawPlate(ctx, pl) {
  const py = G - 8 + pl.anim * 5
  ctx.fillStyle = '#2a1f15'
  ctx.fillRect(pl.x - 4, G - 4, pl.w + 8, 6)
  ctx.fillStyle = pl.pressed ? C.turquoise : C.gold
  ctx.fillRect(pl.x, py, pl.w, 8 - pl.anim * 4)
  ctx.strokeStyle = 'rgba(15,10,5,0.6)'
  ctx.strokeRect(pl.x, py, pl.w, 8 - pl.anim * 4)
}

export function drawMirrorsAndBeams(ctx, mirrors, gate, vt) {
  if (!mirrors || !mirrors.length) return
  for (let i = 0; i < mirrors.length; i++) {
    const m = mirrors[i]
    const mx = m.x
    const my = G - 48
    // Pedestal
    ctx.fillStyle = C.bronze
    ctx.fillRect(mx - 10, G - 12, 20, 12)
    ctx.fillStyle = '#3a2a1c'
    ctx.fillRect(mx - 4, my, 8, 38)

    // Mirror disc
    ctx.save()
    ctx.translate(mx, my)
    const ang = (m.currentAngle - 1) * 0.45
    ctx.rotate(ang)
    ctx.fillStyle = m.currentAngle === m.target ? C.turquoise : C.champagne
    ctx.fillRect(-3, -18, 6, 36)
    ctx.strokeStyle = C.gold
    ctx.lineWidth = 2
    ctx.strokeRect(-4, -19, 8, 38)
    ctx.restore()

    // Solar Beam from sky to mirror
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.strokeStyle = 'rgba(255,235,175,0.38)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(mx - 90, 0)
    ctx.lineTo(mx, my)
    ctx.stroke()

    // Reflected beam
    const aligned = m.currentAngle === m.target
    ctx.strokeStyle = aligned ? 'rgba(22,166,160,0.65)' : 'rgba(224,189,134,0.28)'
    ctx.lineWidth = aligned ? 5 : 3
    ctx.beginPath()
    ctx.moveTo(mx, my)
    if (aligned) {
      const nextX = i < mirrors.length - 1 ? mirrors[i + 1].x : gate.cx
      const nextY = i < mirrors.length - 1 ? G - 48 : 165
      ctx.lineTo(nextX, nextY)
    } else {
      const dirY = m.currentAngle === 0 ? -120 : 45
      ctx.lineTo(mx + 180, my + dirY)
    }
    ctx.stroke()
    ctx.restore()
  }
}

export function drawEntrance(ctx, stonePat) {
  ctx.save()
  const tower = (x0, x1) => {
    ctx.beginPath()
    ctx.moveTo(x0, G)
    ctx.lineTo(x0 + 16, 90)
    ctx.lineTo(x1 - 16, 90)
    ctx.lineTo(x1, G)
    ctx.closePath()
  }
  for (const [a, b] of [
    [10, 200],
    [330, 520],
  ]) {
    tower(a, b)
    ctx.fillStyle = stonePat
    ctx.fill()
    ctx.fillStyle = 'rgba(8,10,9,0.42)'
    ctx.fill()
    ctx.fillStyle = 'rgba(197,160,106,0.3)'
    ctx.fillRect(a + 16, 90, b - a - 32, 4)
    ctx.lineWidth = 1.4
    ctx.strokeStyle = 'rgba(30,18,8,0.5)'
    for (let yy = 130; yy < 400; yy += 34) {
      drawGlyph(ctx, (yy / 34) % 7 | 0, a + (b - a) * 0.33, yy, 18)
      drawGlyph(ctx, (yy / 34 + 3) % 7 | 0, a + (b - a) * 0.66, yy, 18)
    }
  }
  ctx.fillStyle = stonePat
  ctx.fillRect(150, 140, 230, 64)
  ctx.fillRect(130, 126, 270, 16)
  ctx.fillStyle = 'rgba(8,10,9,0.38)'
  ctx.fillRect(150, 140, 230, 64)
  ctx.fillRect(130, 126, 270, 16)
  const dg = ctx.createLinearGradient(0, 204, 0, G)
  dg.addColorStop(0, '#0b0d0c')
  dg.addColorStop(1, '#221a12')
  ctx.fillStyle = dg
  ctx.fillRect(200, 204, 130, G - 204)
  drawWingedSun(ctx, 265, 172, 1.1, 0.95)
  ctx.restore()
}

export function drawChamberWall(ctx, stonePat, wallConfig, wallGlyphs, L, R) {
  if (!wallConfig) return
  const x0 = Math.max(wallConfig.start, L)
  const x1 = Math.min(wallConfig.end, R)
  if (x1 <= x0) return
  ctx.fillStyle = stonePat
  ctx.fillRect(x0, 60, x1 - x0, G - 60)
  ctx.fillStyle = 'rgba(8,10,9,0.66)'
  ctx.fillRect(x0, 60, x1 - x0, G - 60)
  ctx.fillStyle = 'rgba(197,160,106,0.22)'
  for (const yy of [118, 124, 220, 226, 300, 306]) ctx.fillRect(x0, yy, x1 - x0, 2)
  ctx.fillStyle = 'rgba(22,166,160,0.08)'
  ctx.fillRect(x0, 226, x1 - x0, 74)
  if (wallGlyphs) carveGlyphs(ctx, wallGlyphs, L, R)
}

export function drawGate(ctx, g, imgs, stonePat, vt) {
  const lv = g.levelData
  const { x, w, cx, doorL, doorR } = lv.gate
  const open = g.gateOpen
  ctx.globalCompositeOperation = 'lighter'
  const halo = ctx.createRadialGradient(cx, 220, 20, cx, 220, 420)
  halo.addColorStop(0, `rgba(224,189,134,${0.22 + open * 0.4})`)
  halo.addColorStop(1, 'rgba(224,189,134,0)')
  ctx.fillStyle = halo
  ctx.fillRect(cx - 420, -200, 840, 700)
  ctx.globalCompositeOperation = 'source-over'

  const inner = ctx.createRadialGradient(cx, 300, 10, cx, 300, 240)
  inner.addColorStop(0, open > 0 ? '#fff1d0' : '#2a2016')
  inner.addColorStop(0.45, open > 0 ? '#C5A06A' : '#15110c')
  inner.addColorStop(1, '#2a1d10')
  ctx.fillStyle = inner
  ctx.fillRect(doorL, 170, doorR - doorL, G - 170)
  if (open > 0) {
    ctx.save()
    ctx.globalAlpha = open
    ctx.translate(cx, 300)
    ctx.rotate(vt * 0.2)
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = 'rgba(255,240,200,0.12)'
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(-14, -260)
      ctx.lineTo(14, -260)
      ctx.fill()
    }
    ctx.restore()
    ctx.fillStyle = '#d9b47c'
    ctx.fillRect(cx - 40, 384, 80, 56)
    ctx.fillStyle = 'rgba(80,55,30,0.5)'
    ctx.fillRect(cx - 40, 384, 80, 6)
    ctx.fillRect(cx - 34, 400, 68, 2)
    const im = imgs.guardian
    const bob = Math.sin(vt * 2) * 4
    ctx.globalAlpha = open
    if (im) {
      ctx.globalCompositeOperation = 'screen'
      ctx.drawImage(im, cx - 70, 300 + bob, 140, 76)
      ctx.globalCompositeOperation = 'source-over'
    } else drawWingedSun(ctx, cx, 340 + bob, 0.9)
    ctx.globalAlpha = 1
  }

  ctx.save()
  ctx.beginPath()
  ctx.rect(doorL, 170, doorR - doorL, G - 170)
  ctx.clip()
  const dw = (doorR - doorL) / 2
  for (const side of [-1, 1]) {
    const dx = side < 0 ? doorL - open * dw : cx + open * dw
    ctx.fillStyle = stonePat
    ctx.fillRect(dx, 170, dw, G - 170)
    ctx.fillStyle = 'rgba(60,40,20,0.35)'
    ctx.fillRect(dx, 170, dw, G - 170)
    ctx.strokeStyle = 'rgba(197,160,106,0.55)'
    ctx.lineWidth = 2
    ctx.strokeRect(dx + 8, 182, dw - 16, G - 196)
    ctx.lineWidth = 1.6
    ctx.strokeStyle = 'rgba(224,189,134,0.5)'
    for (let k = 0; k < 5; k++) drawGlyph(ctx, (k + (side > 0 ? 3 : 0)) % 7, dx + dw / 2, 215 + k * 46, 22)
  }
  ctx.restore()

  for (const [a, b] of [
    [x - 60, doorL],
    [doorR, x + w + 60],
  ]) {
    ctx.beginPath()
    ctx.moveTo(a, G)
    ctx.lineTo(a + 14, 110)
    ctx.lineTo(b - 14 * (a < cx ? 0 : 1), 110)
    ctx.lineTo(b, G)
    ctx.closePath()
    ctx.fillStyle = stonePat
    ctx.fill()
    const gr = ctx.createLinearGradient(a, 0, b, 0)
    gr.addColorStop(0, 'rgba(5,7,7,0.5)')
    gr.addColorStop(1, 'rgba(5,7,7,0.15)')
    ctx.fillStyle = gr
    ctx.fill()
    ctx.lineWidth = 1.5
    ctx.strokeStyle = 'rgba(30,18,8,0.55)'
    for (let yy = 200; yy < 420; yy += 36) drawGlyph(ctx, (yy / 36) % 7 | 0, (a + b) / 2, yy, 20)
  }
  ctx.fillStyle = stonePat
  ctx.fillRect(x - 40, 96, w + 80, 74)
  ctx.fillStyle = 'rgba(5,7,7,0.25)'
  ctx.fillRect(x - 40, 96, w + 80, 74)
  ctx.fillStyle = 'rgba(245,215,165,0.4)'
  ctx.fillRect(x - 50, 92, w + 100, 6)
  ctx.fillStyle = 'rgba(197,160,106,0.6)'
  ctx.fillRect(x - 40, 166, w + 80, 3)
  drawWingedSun(ctx, cx, 70, 1.6)

  for (let i = 0; i < 5; i++) {
    const sx = cx - 80 + i * 40
    const sy = 132
    const a = ARTIFACTS[i]
    const has = g.collected.has(a.id)
    const lit = g.gate ? i < g.gate.lit : false
    if (lit || has) {
      ctx.globalCompositeOperation = 'lighter'
      const gl = ctx.createRadialGradient(sx, sy, 2, sx, sy, lit ? 42 : 22)
      gl.addColorStop(0, lit ? 'rgba(22,166,160,0.9)' : 'rgba(224,189,134,0.4)')
      gl.addColorStop(1, 'rgba(22,166,160,0)')
      ctx.fillStyle = gl
      ctx.fillRect(sx - 45, sy - 45, 90, 90)
      ctx.globalCompositeOperation = 'source-over'
    }
    ctx.fillStyle = '#0b0d0c'
    ctx.beginPath()
    ctx.arc(sx, sy, 14, 0, Math.PI * 2)
    ctx.fill()
    const im = imgs[a.id]
    if (has && im) {
      ctx.save()
      ctx.beginPath()
      ctx.arc(sx, sy, 13, 0, Math.PI * 2)
      ctx.clip()
      ctx.globalCompositeOperation = 'screen'
      ctx.drawImage(im, sx - 24, sy - 13, 48, 26)
      ctx.restore()
    }
    ctx.strokeStyle = lit ? C.turquoise : has ? C.champagne : C.bronze
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(sx, sy, 14, 0, Math.PI * 2)
    ctx.stroke()
  }
}
