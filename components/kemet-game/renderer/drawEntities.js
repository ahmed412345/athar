import { C, G } from '../data/palette'
import { fireState } from '../engine/update'

export function drawSpikes(ctx, s) {
  ctx.fillStyle = '#2a1f15'
  ctx.fillRect(s.x - 2, G - 3, s.w + 4, 5)
  const n = Math.floor(s.w / 10)
  for (let i = 0; i < n; i++) {
    const x = s.x + i * 10
    const gr = ctx.createLinearGradient(x, 0, x + 10, 0)
    gr.addColorStop(0, '#6a4e30')
    gr.addColorStop(0.5, '#e0bd86')
    gr.addColorStop(1, '#4a3420')
    ctx.fillStyle = gr
    ctx.beginPath()
    ctx.moveTo(x, G)
    ctx.lineTo(x + 5, G - 22)
    ctx.lineTo(x + 10, G)
    ctx.fill()
  }
}

export function drawFire(ctx, f, t, vt, i, chantT = 0) {
  const st = fireState(f, t, chantT)
  ctx.fillStyle = '#1e1610'
  ctx.fillRect(f.x - 4, G - 4, 44, 6)
  ctx.fillStyle = st.frozen ? C.turquoise : C.bronze
  ctx.fillRect(f.x - 4, G - 6, 44, 2)
  ctx.globalCompositeOperation = 'lighter'
  if (st.warn && !st.active) {
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = `rgba(255,150,60,${0.4 + Math.random() * 0.4})`
      ctx.fillRect(f.x + 6 + Math.random() * 24, G - 8 - Math.random() * 18, 2, 2)
    }
  }
  if (st.active) {
    const ramp = Math.min(1, st.ph / 0.12) * Math.min(1, (f.on - st.ph) / 0.12)
    const h = 150 * ramp * (0.88 + 0.12 * Math.sin(vt * 30 + i))
    const gr = ctx.createLinearGradient(0, G, 0, G - h)
    gr.addColorStop(0, 'rgba(255,245,210,0.95)')
    gr.addColorStop(0.35, 'rgba(255,170,70,0.85)')
    gr.addColorStop(1, 'rgba(255,80,20,0)')
    ctx.fillStyle = gr
    const cx = f.x + 18
    ctx.beginPath()
    ctx.moveTo(cx - 16, G)
    ctx.quadraticCurveTo(cx - 22 + Math.sin(vt * 20) * 4, G - h * 0.5, cx + Math.sin(vt * 14) * 6, G - h)
    ctx.quadraticCurveTo(cx + 22 + Math.cos(vt * 18) * 4, G - h * 0.5, cx + 16, G)
    ctx.fill()
    const gl = ctx.createRadialGradient(cx, G - 60, 4, cx, G - 60, 120)
    gl.addColorStop(0, `rgba(255,140,50,${0.3 * ramp})`)
    gl.addColorStop(1, 'rgba(255,140,50,0)')
    ctx.fillStyle = gl
    ctx.fillRect(cx - 120, G - 180, 240, 220)
  }
  ctx.globalCompositeOperation = 'source-over'
}

export function drawTorch(ctx, x, y, vt, i, brazier) {
  const f = 1 + Math.sin(vt * 13 + i) * 0.08 + Math.sin(vt * 7.3 + i * 2) * 0.06
  if (brazier) {
    ctx.fillStyle = '#2a2018'
    ctx.fillRect(x - 3, y - 40, 6, 40)
    ctx.fillStyle = C.bronze
    ctx.beginPath()
    ctx.moveTo(x - 16, y - 48)
    ctx.lineTo(x + 16, y - 48)
    ctx.lineTo(x + 9, y - 38)
    ctx.lineTo(x - 9, y - 38)
    ctx.fill()
    y -= 46
  } else {
    ctx.fillStyle = '#2a2018'
    ctx.fillRect(x - 3, y, 6, 26)
    ctx.fillStyle = C.bronze
    ctx.fillRect(x - 8, y - 6, 16, 8)
  }
  ctx.globalCompositeOperation = 'lighter'
  ctx.fillStyle = 'rgba(255,140,50,0.85)'
  ctx.beginPath()
  ctx.moveTo(x - 8, y - 2)
  ctx.quadraticCurveTo(x - 10, y - 18 * f, x + Math.sin(vt * 9 + i) * 3, y - 32 * f)
  ctx.quadraticCurveTo(x + 10, y - 18 * f, x + 8, y - 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,230,160,0.9)'
  ctx.beginPath()
  ctx.moveTo(x - 4, y - 2)
  ctx.quadraticCurveTo(x - 5, y - 10 * f, x + Math.sin(vt * 11 + i) * 2, y - 18 * f)
  ctx.quadraticCurveTo(x + 5, y - 10 * f, x + 4, y - 2)
  ctx.fill()
  ctx.globalCompositeOperation = 'source-over'
}

export function drawArtifact(ctx, placement, img, vt, i) {
  const bob = Math.sin(vt * 2.4 + i) * 5
  const x = placement.x
  const y = placement.y + bob
  ctx.globalCompositeOperation = 'lighter'
  const gl = ctx.createRadialGradient(x, y, 2, x, y, 60)
  gl.addColorStop(0, 'rgba(224,189,134,0.55)')
  gl.addColorStop(0.5, 'rgba(197,160,106,0.15)')
  gl.addColorStop(1, 'rgba(197,160,106,0)')
  ctx.fillStyle = gl
  ctx.fillRect(x - 60, y - 60, 120, 120)
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(vt * 0.6)
  ctx.fillStyle = 'rgba(255,240,200,0.12)'
  for (let k = 0; k < 6; k++) {
    ctx.rotate(Math.PI / 3)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(-4, -46)
    ctx.lineTo(4, -46)
    ctx.fill()
  }
  ctx.restore()
  if (img) {
    ctx.globalCompositeOperation = 'screen'
    ctx.drawImage(img, x - 42, y - 23, 84, 46)
  } else {
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = C.gold
    ctx.beginPath()
    ctx.arc(x, y, 12, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'lighter'
  for (let k = 0; k < 3; k++) {
    const t = (vt * 0.8 + k / 3) % 1
    const sx = x + Math.sin(k * 2.1 + vt) * 28
    const sy = y + 20 - t * 50
    ctx.fillStyle = `rgba(255,235,190,${(1 - t) * 0.8})`
    ctx.fillRect(sx - 1, sy - 1, 2, 2)
  }
  ctx.globalCompositeOperation = 'source-over'
}

export function drawEnemies(ctx, enemies, projectiles, vt, frozen = false, visionActive = false) {
  for (const e of enemies) {
    if (!e.alive) continue
    const cx = e.x + e.w / 2
    const cy = e.y + e.h / 2
    const stunned = e.stunT > 0
    ctx.save()
    if (stunned) ctx.globalAlpha = 0.45 + 0.25 * Math.sin(vt * 18)

    // Horus vision aura around enemies
    if (visionActive) {
      ctx.globalCompositeOperation = 'lighter'
      const gl = ctx.createRadialGradient(cx, cy, 4, cx, cy, 48)
      gl.addColorStop(0, 'rgba(212,90,74,0.45)')
      gl.addColorStop(1, 'rgba(212,90,74,0)')
      ctx.fillStyle = gl
      ctx.fillRect(cx - 50, cy - 50, 100, 100)
      ctx.globalCompositeOperation = 'source-over'
    }

    if (e.type === 'scarab') {
      // Cursed Stone Scarab Beetle
      ctx.fillStyle = '#241c14'
      ctx.beginPath()
      ctx.ellipse(cx, cy + 2, 15, 10, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = frozen || stunned ? C.turquoise : C.gold
      ctx.lineWidth = 1.8
      ctx.stroke()
      // Glowing dorsal seam
      ctx.beginPath()
      ctx.moveTo(cx - 12, cy + 2)
      ctx.lineTo(cx + 12, cy + 2)
      ctx.stroke()
      // Animated legs
      const legWave = frozen || stunned ? 0 : Math.sin(vt * 16) * 3
      for (const lx of [-8, 0, 8]) {
        ctx.beginPath()
        ctx.moveTo(cx + lx, cy + 8)
        ctx.lineTo(cx + lx + legWave, cy + 13)
        ctx.stroke()
      }
    } else if (e.type === 'cobra') {
      // Uraeus Golden Flame Cobra Statue
      const dir = e.dir || -1
      ctx.save()
      ctx.translate(cx, e.y + e.h)
      ctx.scale(dir, 1)
      // Pedestal base
      ctx.fillStyle = C.bronze
      ctx.fillRect(-14, -10, 28, 10)
      // Coiled body & hood
      ctx.strokeStyle = C.gold
      ctx.lineWidth = 6
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(-6, -10)
      ctx.quadraticCurveTo(-12, -26, 0, -38)
      ctx.quadraticCurveTo(8, -44, 6, -34)
      ctx.stroke()
      // Glowing eye / mouth charge
      const charge = e.fireTimer / e.period
      ctx.fillStyle = frozen ? C.turquoise : charge > 0.75 ? '#ff5722' : C.champagne
      ctx.beginPath()
      ctx.arc(6, -37, 3 + (charge > 0.75 ? 2 : 0), 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    } else if (e.type === 'ba') {
      // Flying Guardian Ba Spirit Bird
      const wingY = frozen || stunned ? 0 : Math.sin(vt * 12 + e.phase) * 11
      ctx.strokeStyle = frozen ? C.turquoise : C.champagne
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(cx - 18, cy - wingY)
      ctx.quadraticCurveTo(cx - 8, cy - 6, cx, cy)
      ctx.quadraticCurveTo(cx + 8, cy - 6, cx + 18, cy - wingY)
      ctx.stroke()
      ctx.fillStyle = C.gold
      ctx.beginPath()
      ctx.arc(cx, cy, 7, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = C.turquoise
      ctx.beginPath()
      ctx.arc(cx + (e.vx >= 0 ? 3 : -3), cy - 1, 2, 0, Math.PI * 2)
      ctx.fill()
    } else if (e.type === 'ushabti') {
      // Animated Stone Ushabti Guard
      const dir = e.vx >= 0 ? 1 : -1
      ctx.save()
      ctx.translate(cx, e.y + e.h)
      ctx.scale(dir, 1)
      // Body
      ctx.fillStyle = '#3d3326'
      ctx.fillRect(-10, -44, 20, 44)
      ctx.strokeStyle = frozen || stunned ? C.turquoise : C.gold
      ctx.lineWidth = 1.6
      ctx.strokeRect(-10, -44, 20, 44)
      // Nemes headcloth
      ctx.fillStyle = C.gold
      ctx.beginPath()
      ctx.arc(0, -46, 8, 0, Math.PI * 2)
      ctx.fill()
      // Glowing eyes & staff
      ctx.fillStyle = frozen || stunned ? C.turquoise : '#ff6b4a'
      ctx.fillRect(2, -48, 3, 2)
      ctx.strokeStyle = C.champagne
      ctx.lineWidth = 2.2
      ctx.beginPath()
      ctx.moveTo(9, -48)
      ctx.lineTo(9, -4)
      ctx.stroke()
      ctx.restore()
    } else if (e.type === 'apophis') {
      // Shadow of Apophis Orb
      ctx.globalCompositeOperation = 'lighter'
      const gl = ctx.createRadialGradient(cx, cy, 2, cx, cy, 28)
      gl.addColorStop(0, frozen ? 'rgba(22,166,160,0.9)' : 'rgba(212,90,74,0.85)')
      gl.addColorStop(0.6, 'rgba(126,87,194,0.4)')
      gl.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = gl
      ctx.fillRect(cx - 30, cy - 30, 60, 60)
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#180c1e'
      ctx.beginPath()
      ctx.arc(cx, cy, 10, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = frozen ? C.turquoise : '#ff6b4a'
      ctx.lineWidth = 2
      ctx.stroke()
    }

    if (frozen) {
      // Frozen hieroglyphic ring around enemy
      ctx.strokeStyle = 'rgba(224,189,134,0.75)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(e.x - 3, e.y - 3, e.w + 6, e.h + 6)
    }
    ctx.restore()
  }

  // Draw Projectiles
  for (const pr of projectiles) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const gl = ctx.createRadialGradient(pr.x, pr.y, 1, pr.x, pr.y, pr.r * 3)
    gl.addColorStop(0, 'rgba(255,220,120,0.95)')
    gl.addColorStop(0.5, 'rgba(255,90,30,0.65)')
    gl.addColorStop(1, 'rgba(255,90,30,0)')
    ctx.fillStyle = gl
    ctx.beginPath()
    ctx.arc(pr.x, pr.y, pr.r * 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}
