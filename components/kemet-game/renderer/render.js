import { C, VIEW_H, G, clamp } from '../data/palette'
import { fireState } from '../engine/update'
import { drawGlyph } from './assetsBuilder'
import {
  drawFar,
  drawMidColumn,
  drawBlock,
  drawLedge,
  drawMover,
  drawCrumbling,
  drawWindDraft,
  drawPlate,
  drawMirrorsAndBeams,
  drawEntrance,
  drawChamberWall,
  drawGate,
} from './drawEnvironment'
import { drawSpikes, drawFire, drawTorch, drawArtifact, drawEnemies } from './drawEntities'
import { drawAfterimages, drawExplorer } from './drawExplorer'

export function render(ctx, g, imgs, A, vw, vh, S) {
  const lv = g.levelData
  const vt = g.vt
  const sk = g.skills
  const stonePat = (A.stones && A.stones[lv.theme]) || A.stone

  ctx.setTransform(S, 0, 0, S, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1
  const camX = g.cam.x
  const camY = (VIEW_H - vh) / 2
  const shx = g.shake ? (Math.random() - 0.5) * g.shake : 0
  const shy = g.shake ? (Math.random() - 0.5) * g.shake : 0
  const dark = g.darkness

  ctx.fillStyle = C.black
  ctx.fillRect(0, 0, vw, vh)
  const fallbackBg = lv.theme === 'saqqara' ? '#121822' : lv.theme === 'maat' ? '#2c1e0f' : '#3a2a18'
  drawFar(ctx, imgs.far, camX, vw, vh, 1, fallbackBg)
  if (dark > 0.01) drawFar(ctx, imgs.dark, camX, vw, vh, dark, '#0d1413')
  ctx.fillStyle = lv.theme === 'saqqara' ? 'rgba(6,10,16,0.52)' : 'rgba(5,7,7,0.42)'
  ctx.fillRect(0, 0, vw, vh)

  ctx.save()
  ctx.translate(0, -camY)
  ctx.globalAlpha = 0.92
  const parM = 0.5
  const spM = 320
  for (let i = Math.floor((camX * parM - 200) / spM); ; i++) {
    const sx = i * spM - camX * parM + 80
    if (sx > vw + 100) break
    if (sx > -100) drawMidColumn(ctx, sx, lv.theme)
  }
  ctx.globalAlpha = 1
  ctx.fillStyle = '#16110c'
  ctx.fillRect(0, 40, vw, 30)
  ctx.fillStyle = `rgba(5,7,7,${0.25 + dark * 0.45})`
  ctx.fillRect(0, -200, vw, 900)
  if (dark < 0.98) {
    ctx.globalCompositeOperation = 'lighter'
    const parS = 0.65
    const spS = 760
    for (let i = Math.floor((camX * parS - 400) / spS); ; i++) {
      const sx = i * spS - camX * parS + 120
      if (sx > vw + 300) break
      const a = (1 - dark) * 0.14 * (0.8 + 0.2 * Math.sin(vt * 0.5 + i))
      const gr = ctx.createLinearGradient(0, -20, 0, G)
      gr.addColorStop(0, `rgba(224,189,134,${a})`)
      gr.addColorStop(1, 'rgba(224,189,134,0)')
      ctx.fillStyle = gr
      ctx.beginPath()
      ctx.moveTo(sx, -20)
      ctx.lineTo(sx + 70, -20)
      ctx.lineTo(sx + 280, G)
      ctx.lineTo(sx + 150, G)
      ctx.closePath()
      ctx.fill()
    }
    ctx.globalCompositeOperation = 'source-over'
  }
  ctx.restore()

  ctx.save()
  ctx.translate(-camX + shx, -camY + shy)
  const L = camX - 220
  const R = camX + vw + 220

  if (L < 620) drawEntrance(ctx, stonePat)
  if (lv.chamberWall && R > lv.chamberWall.start && L < lv.chamberWall.end) {
    drawChamberWall(ctx, stonePat, lv.chamberWall, lv.wallGlyphs, L, R)
  }
  if (R > lv.gate.x - 360) drawGate(ctx, g, imgs, stonePat, vt)

  for (let i = 0; i < lv.checkpoints.length; i++) {
    const x = lv.checkpoints[i] + 6
    if (i === 0 || x < L || x > R) continue
    ctx.fillStyle = stonePat
    ctx.fillRect(x - 7, G - 40, 14, 40)
    ctx.beginPath()
    ctx.moveTo(x - 7, G - 40)
    ctx.lineTo(x, G - 52)
    ctx.lineTo(x + 7, G - 40)
    ctx.fill()
    ctx.fillStyle = 'rgba(5,7,7,0.35)'
    ctx.fillRect(x + 2, G - 40, 5, 40)
    if (g.cp >= i) {
      ctx.globalCompositeOperation = 'lighter'
      const gl = ctx.createRadialGradient(x, G - 44, 1, x, G - 44, 26)
      gl.addColorStop(0, 'rgba(22,166,160,0.9)')
      gl.addColorStop(1, 'rgba(22,166,160,0)')
      ctx.fillStyle = gl
      ctx.fillRect(x - 28, G - 72, 56, 56)
      ctx.globalCompositeOperation = 'source-over'
    }
  }

  for (let i = 0; i < lv.torchesDark.length; i++) {
    const x = lv.torchesDark[i]
    if (x > L && x < R) drawTorch(ctx, x, 250, vt, i, false)
  }
  for (let i = 0; i < lv.braziers.length; i++) {
    const x = lv.braziers[i]
    if (x > L && x < R) drawTorch(ctx, x, G, vt, i + 10, true)
  }

  // Wind drafts
  if (lv.windDrafts) {
    for (const wd of lv.windDrafts) {
      if (wd.x + wd.w > L && wd.x < R) drawWindDraft(ctx, wd, vt)
    }
  }

  if (lv.fakeWall && lv.fakeWall.x + 200 > L && lv.fakeWall.x - 200 < R) {
    ctx.fillStyle = '#0b0d0c'
    ctx.fillRect(lv.fakeWall.x, lv.fakeWall.y, lv.fakeWall.w, lv.fakeWall.h)
    ctx.globalCompositeOperation = 'lighter'
    const gl = ctx.createRadialGradient(lv.fakeWall.x + 50, lv.fakeWall.y + 70, 2, lv.fakeWall.x + 50, lv.fakeWall.y + 70, 70)
    gl.addColorStop(0, 'rgba(22,166,160,0.35)')
    gl.addColorStop(1, 'rgba(22,166,160,0)')
    ctx.fillStyle = gl
    ctx.fillRect(lv.fakeWall.x, lv.fakeWall.y, lv.fakeWall.w, lv.fakeWall.h)
    ctx.globalCompositeOperation = 'source-over'
  }

  if (lv.door && g.doorRect && lv.door.x > L && lv.door.x < R) {
    const d = g.doorRect
    ctx.fillStyle = stonePat
    ctx.fillRect(d.x, d.y, d.w, d.h)
    ctx.fillStyle = 'rgba(40,28,16,0.45)'
    ctx.fillRect(d.x, d.y, d.w, d.h)
    ctx.strokeStyle = 'rgba(197,160,106,0.6)'
    ctx.lineWidth = 2
    ctx.strokeRect(d.x + 5, d.y + 8, d.w - 10, d.h - 16)
    ctx.lineWidth = 1.6
    ctx.strokeStyle = 'rgba(224,189,134,0.55)'
    drawGlyph(ctx, 1, d.x + d.w / 2, d.y + d.h - 230, 26)
    drawGlyph(ctx, 0, d.x + d.w / 2, d.y + d.h - 170, 26)
    drawGlyph(ctx, 5, d.x + d.w / 2, d.y + d.h - 110, 26)
    if (!g.lever) {
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = `rgba(22,166,160,${0.5 + Math.sin(vt * 3) * 0.2})`
      ctx.beginPath()
      ctx.arc(d.x + d.w / 2, d.y + d.h - 60, 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalCompositeOperation = 'source-over'
    }
  }

  for (const s of lv.solids) if (s.x < R && s.x + s.w > L) drawBlock(ctx, s, stonePat, L, R)
  for (const l of lv.ledges) if (l.x < R && l.x + l.w > L) drawLedge(ctx, l, stonePat, false, false)
  if (lv.SecretLedges) {
    for (const sl of lv.SecretLedges) {
      if (sl.x < R && sl.x + sl.w > L) drawLedge(ctx, sl, stonePat, true, sk.visionT > 0)
    }
  }
  for (const m of g.movers) if (m.x < R && m.x + m.w > L) drawMover(ctx, m, stonePat, vt, sk.chantT > 0)
  for (const c of g.crumbling) if (c.x < R && c.x + c.w > L) drawCrumbling(ctx, c, stonePat, vt)
  for (const pl of g.plates) if (pl.x < R && pl.x + pl.w > L) drawPlate(ctx, pl)
  drawMirrorsAndBeams(ctx, g.mirrors, lv.gate, vt)

  if (lv.lever && lv.lever.x > L && lv.lever.x < R) {
    const x = lv.lever.x
    const ang = -0.7 + g.leverAnim * 1.4
    ctx.strokeStyle = '#3a2a1c'
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x, G - 8)
    ctx.lineTo(x + Math.sin(ang) * 34, G - 8 - Math.cos(ang) * 34)
    ctx.stroke()
    ctx.fillStyle = C.gold
    ctx.beginPath()
    ctx.arc(x + Math.sin(ang) * 34, G - 8 - Math.cos(ang) * 34, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = C.bronze
    ctx.fillRect(x - 14, G - 12, 28, 12)
    ctx.fillStyle = 'rgba(245,215,165,0.4)'
    ctx.fillRect(x - 14, G - 12, 28, 2)
    if (!g.lever) {
      ctx.globalCompositeOperation = 'lighter'
      const gl = ctx.createRadialGradient(x, G - 30, 2, x, G - 30, 40)
      gl.addColorStop(0, `rgba(22,166,160,${0.35 + Math.sin(vt * 4) * 0.15})`)
      gl.addColorStop(1, 'rgba(22,166,160,0)')
      ctx.fillStyle = gl
      ctx.fillRect(x - 40, G - 70, 80, 80)
      ctx.globalCompositeOperation = 'source-over'
    }
  }

  for (const s of lv.spikes) if (s.x < R && s.x + s.w > L) drawSpikes(ctx, s)
  for (let i = 0; i < lv.fires.length; i++) {
    if (lv.fires[i].x < R && lv.fires[i].x > L) drawFire(ctx, lv.fires[i], g.t, vt, i, sk.chantT)
  }

  // Draw Enemies & Projectiles
  drawEnemies(ctx, g.enemies, g.projectiles, vt, sk.chantT > 0, sk.visionT > 0)

  for (let i = 0; i < lv.artifacts.length; i++) {
    const a = lv.artifacts[i]
    if (g.collected.has(a.id) || a.x < L || a.x > R) continue
    drawArtifact(ctx, a, imgs[a.id], vt, i)
  }

  drawAfterimages(ctx, g.afterimages)
  const p = g.player
  if (!(g.dead > 0.5)) drawExplorer(ctx, p, sk, vt)

  // Shockwaves (Horus Vision / Ka Stomp / Scribe Chant)
  for (const sw of g.shockwaves) {
    const a = (1 - sw.life / sw.max) * 0.65
    ctx.save()
    ctx.strokeStyle = `rgba(${sw.color},${a})`
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }

  for (const q of g.particles) {
    const a = 1 - q.life / q.max
    if (q.glow) ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = `rgba(${q.color},${a})`
    ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size)
    ctx.globalCompositeOperation = 'source-over'
  }

  if (lv.fakeWall && lv.fakeWall.x + 200 > L && lv.fakeWall.x - 200 < R) {
    const f = lv.fakeWall
    ctx.globalAlpha = 1 - g.fakeReveal * 0.85
    ctx.fillStyle = stonePat
    ctx.fillRect(f.x, f.y, f.w, f.h)
    const gr = ctx.createLinearGradient(0, f.y - 110, 0, f.y + f.h)
    gr.addColorStop(0, 'rgba(255,214,150,0.05)')
    gr.addColorStop(1, 'rgba(5,7,7,0.6)')
    ctx.fillStyle = gr
    ctx.fillRect(f.x, f.y, f.w, f.h)
    ctx.strokeStyle = 'rgba(20,12,6,0.8)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(f.x + 30, f.y + 4)
    ctx.lineTo(f.x + 42, f.y + 30)
    ctx.lineTo(f.x + 34, f.y + 52)
    ctx.lineTo(f.x + 50, f.y + 80)
    ctx.lineTo(f.x + 44, f.y + 108)
    ctx.moveTo(f.x + 42, f.y + 30)
    ctx.lineTo(f.x + 66, f.y + 40)
    ctx.lineTo(f.x + 78, f.y + 66)
    ctx.stroke()
    ctx.globalCompositeOperation = 'lighter'
    ctx.strokeStyle = `rgba(22,166,160,${0.25 + Math.sin(vt * 2.5) * 0.15})`
    ctx.stroke()
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
  }
  ctx.restore()

  ctx.save()
  ctx.translate(0, -camY)
  const parF = 1.3
  const spF = 1150
  for (let i = Math.floor((camX * parF - 300) / spF); ; i++) {
    const sx = i * spF - camX * parF + 400
    if (sx > vw + 120) break
    if (sx < -140) continue
    ctx.fillStyle = 'rgba(5,7,7,0.9)'
    ctx.fillRect(sx, -200, 72, 900)
    ctx.fillRect(sx - 14, 40, 100, 22)
    ctx.fillStyle = 'rgba(197,160,106,0.18)'
    ctx.fillRect(sx + 70, -200, 2, 900)
    ctx.fillStyle = 'rgba(5,7,7,0.92)'
    ctx.beginPath()
    ctx.moveTo(sx - 60, 560)
    ctx.lineTo(sx - 30, 512)
    ctx.lineTo(sx + 20, 500)
    ctx.lineTo(sx + 110, 520)
    ctx.lineTo(sx + 150, 560)
    ctx.fill()
  }
  ctx.restore()

  if (dark > 0.01) {
    const lc = A.light
    const k = 0.5
    const lw = Math.max(1, Math.ceil(vw * k))
    const lh = Math.max(1, Math.ceil(vh * k))
    if (lc.width !== lw || lc.height !== lh) {
      lc.width = lw
      lc.height = lh
    }
    const lx = lc.getContext('2d')
    lx.setTransform(1, 0, 0, 1, 0, 0)
    lx.globalCompositeOperation = 'source-over'
    lx.clearRect(0, 0, lw, lh)
    lx.fillStyle = `rgba(3,5,6,${0.9 * dark})`
    lx.fillRect(0, 0, lw, lh)
    lx.globalCompositeOperation = 'destination-out'
    const hole = (wx, wy, r, a) => {
      const sx = (wx - camX) * k
      const sy = (wy - camY) * k
      const rr = r * k
      if (sx < -rr || sx > lw + rr) return
      const gr = lx.createRadialGradient(sx, sy, 0, sx, sy, rr)
      gr.addColorStop(0, `rgba(0,0,0,${a})`)
      gr.addColorStop(0.55, `rgba(0,0,0,${a * 0.55})`)
      gr.addColorStop(1, 'rgba(0,0,0,0)')
      lx.fillStyle = gr
      lx.fillRect(sx - rr, sy - rr, rr * 2, rr * 2)
    }
    hole(p.x + p.w / 2, p.y + p.h / 2, sk.visionT > 0 ? 340 : 230, 1)
    for (let i = 0; i < lv.torchesDark.length; i++) {
      hole(lv.torchesDark[i], 236, 175 * (1 + Math.sin(vt * 11 + i) * 0.05), 0.95)
    }
    for (const a of lv.artifacts) if (!g.collected.has(a.id)) hole(a.x, a.y, 110, 0.9)
    for (const f of lv.fires) if (fireState(f, g.t, sk.chantT).active) hole(f.x + 18, G - 70, 170, 0.9)
    for (const m of g.movers) hole(m.x + m.w / 2, m.y + 10, 80, 0.6)
    if (lv.lever && !g.lever) hole(lv.lever.x, G - 30, 80, 0.7)
    if (lv.fakeWall) hole(lv.fakeWall.x + 50, lv.fakeWall.y + 50, 70, 0.4)
    ctx.drawImage(lc, 0, 0, vw, vh)

    ctx.globalCompositeOperation = 'lighter'
    for (let i = 0; i < lv.torchesDark.length; i++) {
      const sx = lv.torchesDark[i] - camX
      if (sx < -150 || sx > vw + 150) continue
      const sy = 230 - camY
      const gl = ctx.createRadialGradient(sx, sy, 2, sx, sy, 120)
      gl.addColorStop(0, `rgba(255,150,60,${0.22 * dark})`)
      gl.addColorStop(1, 'rgba(255,150,60,0)')
      ctx.fillStyle = gl
      ctx.fillRect(sx - 120, sy - 120, 240, 240)
    }
    ctx.globalCompositeOperation = 'source-over'
  }

  // Horus Vision screen tint
  if (sk.visionT > 0) {
    ctx.fillStyle = 'rgba(22,166,160,0.07)'
    ctx.fillRect(0, 0, vw, vh)
  }

  // Scribe's Chant time-freeze screen tint
  if (sk.chantT > 0) {
    ctx.fillStyle = 'rgba(224,189,134,0.07)'
    ctx.fillRect(0, 0, vw, vh)
  }

  ctx.globalCompositeOperation = 'lighter'
  for (const m of g.motes) {
    const a = (0.18 + 0.22 * Math.sin(vt * 1.3 + m.ph)) * (1 - dark * 0.5)
    if (a <= 0) continue
    ctx.fillStyle = `rgba(224,189,134,${a})`
    ctx.fillRect(m.x, m.y, m.s, m.s)
  }
  ctx.globalCompositeOperation = 'source-over'

  const vg = ctx.createRadialGradient(vw / 2, vh / 2, vh * 0.42, vw / 2, vh / 2, Math.max(vw, vh) * 0.78)
  vg.addColorStop(0, 'rgba(5,7,7,0)')
  vg.addColorStop(1, 'rgba(5,7,7,0.78)')
  ctx.fillStyle = vg
  ctx.fillRect(0, 0, vw, vh)

  if (g.mode === 'discover' && g.discover) {
    const a = Math.min(1, g.discover.t / 0.8) * 0.45
    ctx.fillStyle = `rgba(5,7,7,${a})`
    ctx.fillRect(0, 0, vw, vh)
  }

  if (g.gate && g.gate.t > 4.6) {
    const a = clamp((g.gate.t - 4.6) / 3.0, 0, 1) * 0.85
    ctx.fillStyle = `rgba(246,227,191,${a})`
    ctx.fillRect(0, 0, vw, vh)
  }

  if (g.dead > 0) {
    const a = 1 - Math.abs(g.dead - 0.5) * 2
    ctx.fillStyle = `rgba(5,7,7,${clamp(a, 0, 1)})`
    ctx.fillRect(0, 0, vw, vh)
  }
}
