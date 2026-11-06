import { clamp, smooth, overlap } from '../data/palette'

export function updateVisuals(g, dt, vw, vh) {
  const lv = g.levelData
  g.vt += dt
  const p = g.player
  let tx
  let rate = 6
  if (g.mode === 'discover' && g.discover) {
    const a = lv.artifacts.find((x) => x.id === g.discover.id)
    tx = (a ? a.x : p.x) - vw / 2
    rate = 5
  } else if (g.mode === 'gate' || g.mode === 'end' || g.mode === 'treasure') {
    tx = lv.gate.cx - vw / 2
    rate = 2.5
  } else {
    g.cam.look += (p.face * Math.min(110, vw * 0.1) - g.cam.look) * (1 - Math.exp(-dt * 2))
    tx = p.x + p.w / 2 - vw / 2 + g.cam.look
  }
  tx = clamp(tx, 0, Math.max(0, lv.worldW - vw))
  const prevCam = g.cam.x
  if (!g.cam.init) {
    g.cam.x = tx
    g.cam.init = true
  } else g.cam.x += (tx - g.cam.x) * (1 - Math.exp(-dt * rate))
  const camDelta = g.cam.x - prevCam

  const cx = g.cam.x + vw / 2
  const chamberDark = smooth(lv.darkStart - 180, lv.darkStart + 120, cx) * (1 - smooth(lv.darkEnd - 120, lv.darkEnd + 180, cx))
  const rawDark = Math.max(lv.baseDarkness || 0, chamberDark)
  // Horus Vision reduces darkness slightly to help see
  g.darkness = g.skills.visionT > 0 ? rawDark * 0.45 : rawDark

  g.shake *= Math.exp(-dt * 6)
  if (g.shake < 0.05) g.shake = 0
  p.squash *= Math.exp(-dt * 12)

  if (lv.fakeWall) {
    const inFake =
      g.skills.visionT > 0 ||
      overlap(
        { x: p.x, y: p.y, w: p.w, h: p.h },
        { x: lv.fakeWall.x - 4, y: lv.fakeWall.y, w: lv.fakeWall.w + 4, h: lv.fakeWall.h },
      )
    g.fakeReveal += ((inFake ? 1 : 0) - g.fakeReveal) * (1 - Math.exp(-dt * 6))
  }
  g.leverAnim += ((g.lever ? 1 : 0) - g.leverAnim) * (1 - Math.exp(-dt * 8))

  if (g.mode === 'end') p.celebrate = true

  for (let i = g.particles.length - 1; i >= 0; i--) {
    const q = g.particles[i]
    q.life += dt
    if (q.life >= q.max) {
      g.particles.splice(i, 1)
      continue
    }
    q.vy += q.grav * dt
    q.x += q.vx * dt
    q.y += q.vy * dt
    q.vx *= 0.98
    q.vy *= 0.98
  }

  for (let i = g.afterimages.length - 1; i >= 0; i--) {
    const ai = g.afterimages[i]
    ai.life += dt
    if (ai.life >= ai.max) g.afterimages.splice(i, 1)
  }

  for (let i = g.shockwaves.length - 1; i >= 0; i--) {
    const sw = g.shockwaves[i]
    sw.life += dt
    if (sw.life >= sw.max) {
      g.shockwaves.splice(i, 1)
      continue
    }
    sw.r = (sw.life / sw.max) * sw.maxR
  }

  const mw = vw + 40
  for (const m of g.motes) {
    m.x -= camDelta * m.z * 0.6 - Math.sin(g.vt * 0.3 + m.ph) * 4 * dt
    m.y += (Math.sin(g.vt * 0.5 + m.ph) * 6 - 3) * dt
    if (m.x < -20) m.x += mw
    if (m.x > mw - 20) m.x -= mw
    if (m.y < -20) m.y += vh + 40
    if (m.y > vh + 20) m.y -= vh + 40
  }
}
