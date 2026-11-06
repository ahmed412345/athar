import { C, WALK, RUN } from '../data/palette'

export function drawAfterimages(ctx, afterimages) {
  for (const ai of afterimages) {
    const a = (1 - ai.life / ai.max) * 0.45
    ctx.save()
    ctx.fillStyle = `rgba(${ai.color},${a})`
    ctx.beginPath()
    ctx.roundRect(ai.x + 2, ai.y + 4, ai.w - 4, ai.h - 6, 8)
    ctx.fill()
    ctx.restore()
  }
}

export function drawExplorer(ctx, p, skills, vt) {
  if (skills.invulnT > 0 && Math.floor(vt * 16) % 2 === 0) return

  const cx = p.x + p.w / 2
  const fy = p.y + p.h + 5
  const speed = Math.abs(p.vx)
  let st
  if (p.celebrate) st = 'celebrate'
  else if (p.collectT > 0) st = 'collect'
  else if (!p.onGround) st = p.vy < 0 ? 'jump' : 'fall'
  else if (speed > 20) st = speed > WALK + 15 ? 'run' : 'walk'
  else st = 'idle'

  let thF = 0
  let thB = 0
  let knF = 0.05
  let knB = 0.05
  let arF = 0.1
  let arB = -0.1
  let elF = 0.25
  let elB = 0.2
  let bob = 0
  let lean = 0
  const ph = p.walkPhase
  switch (st) {
    case 'idle': {
      const b = Math.sin(vt * 2.2)
      bob = b * 0.7
      thF = 0.06
      thB = -0.06
      arF = 0.14 + b * 0.04
      arB = -0.12
      break
    }
    case 'walk':
    case 'run': {
      const amp = st === 'run' ? 0.85 : 0.55
      const s = Math.sin(ph)
      const c = Math.cos(ph)
      thF = s * amp
      thB = -s * amp
      knF = 0.15 + Math.max(0, -c) * amp * 1.4
      knB = 0.15 + Math.max(0, c) * amp * 1.4
      arF = -s * amp * 0.9
      arB = s * amp * 0.9
      elF = st === 'run' ? 1.1 : 0.45
      elB = elF
      bob = -Math.abs(c) * (st === 'run' ? 2.6 : 1.4)
      lean = st === 'run' ? 0.14 : 0.04
      break
    }
    case 'jump':
      thF = 0.95
      knF = 1.3
      thB = -0.25
      knB = 0.55
      arF = 2.5
      elF = 0.3
      arB = -0.8
      elB = 0.5
      lean = 0.05
      break
    case 'fall':
      thF = 0.35
      knF = 0.4
      thB = -0.2
      knB = 0.65
      arF = 1.9
      elF = 0.4
      arB = -1.5
      elB = 0.4
      break
    case 'collect':
      arF = 2.95
      arB = 2.75
      elF = 0.15
      elB = 0.15
      bob = -1
      break
    case 'celebrate': {
      const hop = Math.abs(Math.sin(vt * 5)) * 9
      bob = -hop
      arF = 2.7 + Math.sin(vt * 10) * 0.3
      arB = 2.6 - Math.sin(vt * 10) * 0.3
      elF = 0.2
      elB = 0.2
      thF = hop > 3 ? 0.4 : 0
      knF = hop > 3 ? 0.6 : 0.05
      thB = hop > 3 ? -0.2 : 0
      knB = hop > 3 ? 0.5 : 0.05
      break
    }
  }

  ctx.save()
  if (p.onGround || st === 'celebrate') {
    ctx.fillStyle = 'rgba(5,7,7,0.35)'
    ctx.beginPath()
    ctx.ellipse(cx, fy - 1, 16, 4, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.translate(cx, fy)
  const sq = p.squash
  const stretch = !p.onGround && p.vy < 0 ? 0.05 : 0
  ctx.scale(p.face * (1 + sq * 0.7 - stretch * 0.5), 1 - sq + stretch)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  const hip = { x: lean * 6, y: -28 + bob }
  const sh = { x: lean * 22, y: -46 + bob }
  const seg = (x, y, a, len) => [x + Math.sin(a) * len, y + Math.cos(a) * len]

  const leg = (th, kn, up, low) => {
    const [kx, ky] = seg(hip.x, hip.y, th, 14)
    const [fx, fyy] = seg(kx, ky, th - kn, 14)
    ctx.strokeStyle = up
    ctx.lineWidth = 6.5
    ctx.beginPath()
    ctx.moveTo(hip.x, hip.y)
    ctx.lineTo(kx, ky)
    ctx.stroke()
    ctx.strokeStyle = low
    ctx.lineWidth = 5.2
    ctx.beginPath()
    ctx.moveTo(kx, ky)
    ctx.lineTo(fx, fyy)
    ctx.stroke()
    ctx.fillStyle = '#3a2a1c'
    ctx.beginPath()
    ctx.ellipse(fx + 2.5, fyy - 0.5, 4.6, 2.3, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  const arm = (a, el, sleeve, skin) => {
    const [ex, ey] = seg(sh.x, sh.y + 1, a, 11)
    const [hx, hy] = seg(ex, ey, a + el, 10)
    ctx.strokeStyle = sleeve
    ctx.lineWidth = 5.2
    ctx.beginPath()
    ctx.moveTo(sh.x, sh.y + 1)
    ctx.lineTo(ex, ey)
    ctx.stroke()
    ctx.strokeStyle = skin
    ctx.lineWidth = 4.2
    ctx.beginPath()
    ctx.moveTo(ex, ey)
    ctx.lineTo(hx, hy)
    ctx.stroke()
    ctx.fillStyle = skin
    ctx.beginPath()
    ctx.arc(hx, hy, 2.6, 0, Math.PI * 2)
    ctx.fill()
    return [hx, hy]
  }

  arm(arB, elB, '#b5a890', '#86593a')
  leg(thB, knB, '#b5a78c', '#9e8f74')
  leg(thF, knF, '#d8ccb4', '#c6b698')

  ctx.fillStyle = '#5a4029'
  ctx.beginPath()
  ctx.roundRect(hip.x - 15, hip.y - 4, 10, 11, 2)
  ctx.fill()
  ctx.fillStyle = C.bronze
  ctx.fillRect(hip.x - 15, hip.y - 4, 10, 4)
  ctx.fillStyle = C.gold
  ctx.fillRect(hip.x - 11, hip.y - 1, 2, 2)

  ctx.fillStyle = '#ddd2bb'
  ctx.beginPath()
  ctx.moveTo(sh.x - 6.5, sh.y + 1)
  ctx.lineTo(sh.x + 6.5, sh.y + 1)
  ctx.lineTo(hip.x + 7.5, hip.y)
  ctx.lineTo(hip.x + 9.5, hip.y + 9)
  ctx.lineTo(hip.x - 9.5, hip.y + 9)
  ctx.lineTo(hip.x - 7.5, hip.y)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = 'rgba(112,83,55,0.25)'
  ctx.fillRect(hip.x - 9, hip.y + 6, 19, 3)
  ctx.fillStyle = C.bronze
  ctx.beginPath()
  ctx.moveTo(sh.x - 7, sh.y)
  ctx.lineTo(sh.x + 2, sh.y)
  ctx.lineTo(hip.x + 1, hip.y - 3)
  ctx.lineTo(hip.x - 7.5, hip.y - 2)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = C.gold
  ctx.fillRect(hip.x - 8, hip.y - 2.5, 16, 3.5)
  ctx.strokeStyle = '#4a3624'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(sh.x + 5, sh.y + 1)
  ctx.lineTo(hip.x - 10, hip.y - 2)
  ctx.stroke()

  const hx = sh.x + 1.5
  const hy = sh.y - 9
  ctx.fillStyle = '#a5714a'
  ctx.fillRect(sh.x - 1.5, sh.y - 4, 4, 5)
  ctx.beginPath()
  ctx.arc(hx, hy, 7.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(hx + 7, hy)
  ctx.lineTo(hx + 9.2, hy + 2.2)
  ctx.lineTo(hx + 6.6, hy + 3)
  ctx.fill()
  ctx.fillStyle = '#1f1712'
  ctx.beginPath()
  ctx.arc(hx - 1.5, hy + 0.5, 7.4, Math.PI * 0.55, Math.PI * 1.25)
  ctx.lineTo(hx - 1, hy)
  ctx.fill()
  const k = Math.min(1, speed / RUN)
  const wave = Math.sin(vt * 9) * 2.5
  const lift = !p.onGround ? (p.vy < 0 ? 5 : -4) : 0
  ctx.strokeStyle = '#11847f'
  ctx.lineWidth = 2.6
  ctx.beginPath()
  ctx.moveTo(hx - 6, hy - 2)
  ctx.quadraticCurveTo(hx - 13 - k * 6, hy + 1 + wave * 0.5 + lift * 0.4, hx - 19 - k * 12, hy + 4 + wave + lift)
  ctx.stroke()
  ctx.strokeStyle = C.turquoise
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(hx - 6, hy - 3)
  ctx.quadraticCurveTo(hx - 12 - k * 6, hy - 3 - wave * 0.4 + lift * 0.3, hx - 18 - k * 10, hy - 1 - wave + lift)
  ctx.stroke()
  ctx.fillStyle = C.turquoise
  ctx.beginPath()
  ctx.arc(hx, hy - 1, 8.3, Math.PI, Math.PI * 2)
  ctx.lineTo(hx + 8.3, hy - 1)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = C.gold
  ctx.fillRect(hx - 8.3, hy - 2.2, 16.6, 1.8)
  ctx.fillStyle = '#1a120c'
  ctx.beginPath()
  ctx.arc(hx + 4, hy + 0.6, 1.15, 0, Math.PI * 2)
  ctx.fill()

  const [hxF, hyF] = arm(arF, elF, '#ddd2bb', '#a5714a')
  if (st === 'collect' || st === 'celebrate') {
    ctx.globalCompositeOperation = 'lighter'
    const gx = hxF
    const gy = hyF - 6
    const gl = ctx.createRadialGradient(gx, gy, 1, gx, gy, 18)
    gl.addColorStop(0, 'rgba(255,236,190,0.95)')
    gl.addColorStop(1, 'rgba(224,189,134,0)')
    ctx.fillStyle = gl
    ctx.fillRect(gx - 20, gy - 20, 40, 40)
    ctx.globalCompositeOperation = 'source-over'
  }
  ctx.restore()

  // Draw Sacred Alabaster Shield ring if active
  if (skills.shieldActive) {
    ctx.save()
    ctx.strokeStyle = `rgba(224,189,134,${0.32 + 0.14 * Math.sin(vt * 4)})`
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.ellipse(cx, p.y + p.h / 2, 22, 34, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }

  // Draw Horus Vision active eye above explorer
  if (skills.visionT > 0) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.strokeStyle = C.turquoise
    ctx.lineWidth = 1.8
    const ey = p.y - 16 + Math.sin(vt * 5) * 2
    ctx.beginPath()
    ctx.moveTo(cx - 10, ey)
    ctx.quadraticCurveTo(cx, ey - 7, cx + 10, ey)
    ctx.quadraticCurveTo(cx, ey + 7, cx - 10, ey)
    ctx.stroke()
    ctx.fillStyle = C.champagne
    ctx.beginPath()
    ctx.arc(cx, ey, 2.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}
