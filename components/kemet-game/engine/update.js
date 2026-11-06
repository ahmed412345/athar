import {
  G,
  GRAVITY,
  JUMP_V,
  JUMP_CUT,
  WALK,
  RUN,
  DASH_V,
  DASH_DUR,
  DASH_CD,
  STOMP_V,
  VISION_DUR,
  VISION_CD,
  CHANT_DUR,
  CHANT_CD,
  overlap,
  clamp,
  approach,
} from '../data/palette'
import { ARTIFACTS } from '../data/artifacts'
import { sfx } from './audio'
import { writeSave } from './saveSystem'
import { burst, spawnAfterimage } from './particles'

export function fireState(f, t, chantT = 0) {
  if (chantT > 0) return { active: false, warn: false, ph: 0, frozen: true }
  const ph = (t + f.offset) % f.period
  return { active: ph < f.on, warn: ph > f.period - 0.5, ph, frozen: false }
}

export function die(g) {
  if (g.dead > 0 || g.mode !== 'play') return
  g.dead = 1
  g.respawned = false
  g.deaths++
  g.skills.dashT = 0
  g.skills.stompActive = false
  const p = g.player
  sfx.hurt()
  burst(g, p.x + p.w / 2, Math.min(p.y + p.h / 2, 520), 26, {
    speed: 160,
    color: '197,160,106',
    life: 0.9,
    glow: true,
  })
}

export function hurtOrDie(g, hooks, ignoreShield = false) {
  if (g.dead > 0 || g.mode !== 'play') return
  if (!ignoreShield && g.skills.invulnT > 0) return
  if (!ignoreShield && g.skills.shieldActive && g.collected.has('vessel')) {
    g.skills.shieldActive = false
    g.skills.invulnT = 1.65
    g.player.vy = -440
    g.player.onGround = false
    g.shake = Math.max(g.shake, 5)
    sfx.shieldBreak()
    burst(g, g.player.x + g.player.w / 2, g.player.y + g.player.h / 2, 28, {
      speed: 170,
      color: '22,166,160',
      life: 0.85,
      glow: true,
    })
    hooks.onToast?.({ key: 'shieldBroken' })
    return
  }
  die(g)
}

export function respawn(g) {
  const lv = g.levelData
  const p = g.player
  p.x = lv.checkpoints[g.cp] || 80
  p.y = G - p.h - 1
  p.vx = 0
  p.vy = 0
  p.groundPlat = null
  p.onGround = true
  p.face = 1
  g.skills.shieldActive = g.collected.has('vessel')
  g.skills.invulnT = 0.6
  g.skills.dashT = 0
  g.skills.stompActive = false
  g.projectiles = []
  for (const c of g.crumbling) {
    c.state = 'solid'
    c.timer = 0
  }
  g.respawned = true
}

function getPrompt(g, nearLever, nearGate, nearMirror) {
  const p = g.player
  const x = p.x
  const T = g.isTouch
  const has = (id) => g.collected.has(id)
  const lv = g.levelData
  if (g.mode !== 'play') return null
  if (nearMirror) return T ? 'mirrorTouch' : 'mirrorKey'
  if (nearLever) return T ? 'leverTouch' : 'leverKey'
  if (nearGate) return T ? 'gateTouch' : 'gateKey'
  if (lv.door && !g.lever && x > lv.door.x - 130 && x < lv.door.x) return 'doorClosed'

  if (g.levelId === 1) {
    if (x < 380) return T ? 'moveTouch' : 'moveKey'
    if (x < 1000) return T ? 'jumpTouch' : 'jumpKey'
    if (x < 1320) return T ? 'runTouch' : 'runKey'
    if (x < 1960 && !has('amulet')) return 'amuletHint'
    if (x > 2330 && x < 2470) return 'spikesHint'
    if (x > 2470 && x < 2600) return 'platformHint'
    if (x > 3200 && x < 3460 && !has('scarab')) return 'scarabHint'
    if (x > 4140 && x < 4300) return 'flamesHint'
  } else if (g.levelId === 2) {
    if (x > 1750 && x < 1950) return 'windHint'
    if (x > 2020 && x < 2280) return 'stompHint'
    if (x > 3500 && x < 3680 && has('amulet')) return 'scarabHint'
    if (x > 5340 && x < 5530 && !g.lever) return 'stompHint'
  } else if (g.levelId === 3) {
    if (x > 1360 && x < 1540) return 'windHint'
    if (x > 4880 && x < 5300 && !g.lever) return 'mirrorHint'
  }
  return null
}

function updateGate(g, dt, hooks) {
  const lv = g.levelData
  const GATE = lv.gate
  const gt = g.gate
  const p = g.player
  gt.t += dt
  const totalSlots = lv.requiredArtifacts.length
  const lit = gt.t > 0.5 ? Math.min(totalSlots, Math.floor((gt.t - 0.5) / 0.42) + 1) : 0
  if (lit > gt.lit) {
    gt.lit = lit
    sfx.chime(lit)
    burst(g, GATE.cx - 80 + (lit - 1) * 40, 140, 14, {
      speed: 90,
      color: '22,166,160',
      glow: true,
      life: 0.9,
    })
  }
  if (gt.t > 2.8) {
    if (!gt.rumble) {
      gt.rumble = true
      sfx.gate()
    }
    g.gateOpen = Math.min(1, (gt.t - 2.8) / 2.2)
    if (g.gateOpen < 1) g.shake = Math.max(g.shake, 4)
  }
  let dir = 0
  if (gt.t > 5.1) {
    const target = GATE.cx - p.w / 2
    if (Math.abs(p.x - target) > 6) dir = Math.sign(target - p.x)
    else p.celebrate = true
  } else {
    p.face = Math.sign(GATE.cx - (p.x + p.w / 2)) || 1
  }
  if (gt.t > 7.6 && !gt.sent) {
    gt.sent = true
    hooks.onTreasure?.()
  }
  return dir
}

export function update(g, input, dt, hooks) {
  const lv = g.levelData
  const p = g.player
  const sk = g.skills
  g.elapsed += dt

  if (g.mode === 'discover') {
    g.discover.t += dt
    if (!g.discover.sent && g.discover.t > 0.8) {
      g.discover.sent = true
      hooks.onDiscover?.(g.discover.id)
    }
    input.jumpPressed = false
    input.interactPressed = false
    input.visionPressed = false
    input.chantPressed = false
    input.dashPressed = false
    input.stompPressed = false
    return
  }

  g.t += dt

  // Cooldowns & active timers
  if (sk.visionT > 0) sk.visionT = Math.max(0, sk.visionT - dt)
  if (sk.visionCd > 0) sk.visionCd = Math.max(0, sk.visionCd - dt)
  if (sk.dashT > 0) sk.dashT = Math.max(0, sk.dashT - dt)
  if (sk.dashCd > 0) sk.dashCd = Math.max(0, sk.dashCd - dt)
  if (sk.chantT > 0) sk.chantT = Math.max(0, sk.chantT - dt)
  if (sk.chantCd > 0) sk.chantCd = Math.max(0, sk.chantCd - dt)
  if (sk.invulnT > 0) sk.invulnT = Math.max(0, sk.invulnT - dt)

  // Update moving platforms (paused during Scribe's Chant!)
  const frozen = sk.chantT > 0
  for (let i = 0; i < lv.movers.length; i++) {
    const m = lv.movers[i]
    const st = g.movers[i]
    if (frozen) {
      st.dx = 0
      st.dy = 0
      st.py = st.y
      continue
    }
    const s = 0.5 - 0.5 * Math.cos((g.t / m.period) * Math.PI * 2 + m.phase)
    const nx = m.x + m.ax * s
    const ny = m.y + m.ay * s
    st.dx = nx - st.x
    st.dy = ny - st.y
    st.py = st.y
    st.x = nx
    st.y = ny
  }

  // Update crumbling platforms
  for (const c of g.crumbling) {
    if (c.state === 'shaking') {
      c.timer -= dt
      if (c.timer <= 0) {
        c.state = 'broken'
        c.timer = 3.2
        sfx.land()
        burst(g, c.x + c.w / 2, c.y + 8, 16, { speed: 100, color: '197,160,106', grav: 280 })
      }
    } else if (c.state === 'broken') {
      c.timer -= dt
      if (c.timer <= 0) {
        c.state = 'solid'
        c.timer = 0
      }
    }
  }

  // Update doors & plates
  if (lv.door && g.doorRect) {
    if (g.lever && g.doorP < 1) {
      g.doorP = Math.min(1, g.doorP + dt / 1.8)
      g.shake = Math.max(g.shake, 2)
    }
    g.doorRect.y = lv.door.y - g.doorP * (lv.door.h - 10)
  }
  for (const pl of g.plates) {
    pl.anim += ((pl.pressed ? 1 : 0) - pl.anim) * (1 - Math.exp(-dt * 10))
  }

  if (g.dead > 0) {
    g.dead -= dt
    if (g.dead < 0.5 && !g.respawned) respawn(g)
    if (g.dead < 0) g.dead = 0
    input.jumpPressed = false
    input.interactPressed = false
    input.visionPressed = false
    input.chantPressed = false
    input.dashPressed = false
    input.stompPressed = false
    return
  }

  // Cast Horus Vision (Q)
  if (input.visionPressed && g.mode === 'play') {
    if (g.collected.has('amulet') && sk.visionCd <= 0) {
      sk.visionT = VISION_DUR
      sk.visionCd = VISION_CD
      sfx.vision()
      g.shockwaves.push({ x: p.x + p.w / 2, y: p.y + p.h / 2, r: 10, maxR: 380, life: 0, max: 0.65, color: '22,166,160' })
      hooks.onToast?.({ key: 'visionActivated' })
    }
  }
  input.visionPressed = false

  // Cast Scribe's Chant (R)
  if (input.chantPressed && g.mode === 'play') {
    if (g.collected.has('papyrus') && sk.chantCd <= 0) {
      sk.chantT = CHANT_DUR
      sk.chantCd = CHANT_CD
      sfx.chant()
      g.shockwaves.push({ x: p.x + p.w / 2, y: p.y + p.h / 2, r: 10, maxR: 440, life: 0, max: 0.75, color: '224,189,134' })
      hooks.onToast?.({ key: 'chantActivated' })
    }
  }
  input.chantPressed = false

  // Cast Khepri Solar Dash (Shift/X in mid-air)
  if (input.dashPressed && g.mode === 'play') {
    if (g.collected.has('scarab') && !p.onGround && !sk.airDashed && sk.dashCd <= 0) {
      sk.dashT = DASH_DUR
      sk.dashCd = DASH_CD
      sk.airDashed = true
      sk.stompActive = false
      p.vy = 0
      p.vx = p.face * DASH_V
      sfx.dash()
      burst(g, p.x + p.w / 2, p.y + p.h / 2, 18, { speed: 150, color: '224,189,134', glow: true })
    }
  }
  input.dashPressed = false

  // Cast Ka Anchor Stomp (S / Down in mid-air)
  if (input.stompPressed && g.mode === 'play') {
    if (g.collected.has('statuette') && !p.onGround && !sk.stompActive) {
      sk.stompActive = true
      sk.dashT = 0
      p.vx *= 0.2
      p.vy = STOMP_V
      sfx.jump()
    }
  }
  input.stompPressed = false

  let dir = 0
  if (g.mode === 'play' && p.collectT <= 0) dir = (input.right ? 1 : 0) - (input.left ? 1 : 0)
  if (p.collectT > 0) p.collectT -= dt
  if (g.mode === 'gate') dir = updateGate(g, dt, hooks)

  if (sk.dashT > 0) {
    p.vx = p.face * DASH_V
    p.vy = 0
    if (Math.random() < 0.65) spawnAfterimage(g)
  } else if (sk.stompActive) {
    p.vx *= 0.9
    p.vy = STOMP_V
    if (Math.random() < 0.5) spawnAfterimage(g)
  } else {
    if (dir !== 0 && p.onGround) p.runHold += dt
    else if (dir === 0) p.runHold = 0
    const maxV = g.mode === 'gate' ? WALK * 0.7 : input.run || p.runHold > 0.7 ? RUN : WALK
    const accel = p.onGround ? (dir ? 2300 : 2800) : 1600
    p.vx = approach(p.vx, dir * maxV, accel * dt)
    if (dir) p.face = dir

    p.coyote = p.onGround ? 0.1 : p.coyote - dt
    p.jumpBuf -= dt
    if (input.jumpPressed && g.mode === 'play') p.jumpBuf = 0.13
    input.jumpPressed = false
    if (p.jumpBuf > 0 && p.coyote > 0 && p.collectT <= 0) {
      p.vy = -JUMP_V
      p.jumpBuf = 0
      p.coyote = 0
      p.onGround = false
      p.groundPlat = null
      sfx.jump()
    }
    if (!input.jump && p.vy < JUMP_CUT && !p.inWind) p.vy = JUMP_CUT
    p.vy = Math.min(p.vy + GRAVITY * dt, 1100)
  }
  input.jumpPressed = false

  // Wind drafts (rising sand columns)
  p.inWind = false
  if (lv.windDrafts && lv.windDrafts.length && !sk.stompActive) {
    for (const wd of lv.windDrafts) {
      if (overlap(p, wd)) {
        p.inWind = true
        const targetVy = input.jump ? -540 : -320
        p.vy = approach(p.vy, targetVy, 2600 * dt)
        p.onGround = false
        if (Math.random() < dt * 20) {
          burst(g, wd.x + Math.random() * wd.w, p.y + p.h, 1, {
            angle: -Math.PI / 2,
            spread: 0.3,
            speed: 180,
            color: '224,189,134',
            life: 0.45,
          })
        }
      }
    }
  }

  const ox = p.x
  const oy = p.y
  if (p.groundPlat) {
    p.x += p.groundPlat.dx
    p.y += p.groundPlat.dy
  }

  const solids = lv.solids
  const door = lv.door && g.doorP < 1 ? g.doorRect : null

  p.x += p.vx * dt
  const dxm = p.x - ox
  const resolveX = (s) => {
    if (!overlap(p, s)) return
    if (dxm > 0) p.x = s.x - p.w
    else if (dxm < 0) p.x = s.x + s.w
    else {
      const left = p.x + p.w - s.x
      const right = s.x + s.w - p.x
      p.x = left < right ? s.x - p.w : s.x + s.w
    }
    p.vx = 0
    sk.dashT = 0
  }
  for (const s of solids) resolveX(s)
  if (door) resolveX(door)
  p.x = clamp(p.x, 0, lv.worldW - 60 - p.w)

  const prevBottom = p.y + p.h
  const vyBefore = p.vy
  const wasGround = p.onGround
  const wasStomping = sk.stompActive
  p.y += p.vy * dt
  const dym = p.y - oy
  p.onGround = false
  p.groundPlat = null
  const resolveY = (s) => {
    if (!overlap(p, s)) return
    if (dym >= 0) {
      p.y = s.y - p.h
      p.vy = 0
      p.onGround = true
    } else {
      p.y = s.y + s.h
      p.vy = 0
    }
  }
  for (const s of solids) resolveY(s)
  if (door) resolveY(door)

  if (p.vy >= 0) {
    const bottom = p.y + p.h
    const allLedges = sk.visionT > 0 && lv.SecretLedges ? [...lv.ledges, ...lv.SecretLedges] : lv.ledges
    for (const l of allLedges) {
      if (prevBottom <= l.y + 4 && bottom >= l.y && p.x + p.w > l.x + 3 && p.x < l.x + l.w - 3) {
        p.y = l.y - p.h
        p.vy = 0
        p.onGround = true
      }
    }
    for (const m of g.movers) {
      if (prevBottom <= Math.max(m.y, m.py) + 4 && p.y + p.h >= m.y && p.x + p.w > m.x + 3 && p.x < m.x + m.w - 3) {
        p.y = m.y - p.h
        p.vy = 0
        p.onGround = true
        p.groundPlat = m
      }
    }
    for (const c of g.crumbling) {
      if (c.state === 'broken') continue
      if (prevBottom <= c.y + 4 && bottom >= c.y && p.x + p.w > c.x + 3 && p.x < c.x + c.w - 3) {
        if (wasStomping) {
          c.state = 'broken'
          c.timer = 3.2
          sfx.stomp()
          g.shake = Math.max(g.shake, 6)
          burst(g, c.x + c.w / 2, c.y + 8, 22, { speed: 160, color: '22,166,160', glow: true })
          hooks.onToast?.({ key: 'crumbleBroken' })
        } else {
          p.y = c.y - p.h
          p.vy = 0
          p.onGround = true
          if (c.state === 'solid') {
            c.state = 'shaking'
            c.timer = 0.55
          }
        }
      }
    }
  }

  if (p.onGround) {
    sk.airDashed = false
    if (wasStomping) {
      sk.stompActive = false
      p.squash = 0.28
      g.shake = Math.max(g.shake, 7)
      sfx.stomp()
      g.shockwaves.push({ x: p.x + p.w / 2, y: p.y + p.h, r: 8, maxR: 135, life: 0, max: 0.4, color: '22,166,160' })
      burst(g, p.x + p.w / 2, p.y + p.h, 24, {
        angle: -Math.PI / 2,
        spread: 2.8,
        speed: 150,
        color: '22,166,160',
        life: 0.65,
        glow: true,
      })

      // Check heavy pressure plates
      const pcx = p.x + p.w / 2
      for (const pl of g.plates) {
        if (!pl.pressed && Math.abs(pcx - (pl.x + pl.w / 2)) < 68 && Math.abs(p.y + p.h - G) < 25) {
          pl.pressed = true
          if (pl.opensDoor) {
            g.lever = true
            sfx.lever()
            writeSave(g)
            hooks.onToast?.({ key: 'platePressed' })
          }
        }
      }

      // Stun nearby ground enemies
      for (const e of g.enemies) {
        if (!e.alive || e.stunT > 0) continue
        const ecx = e.x + e.w / 2
        const ecy = e.y + e.h / 2
        if (Math.abs(ecx - pcx) < 125 && Math.abs(ecy - (p.y + p.h)) < 75) {
          e.stunT = 6.0
          g.enemiesDefeated++
          sfx.enemyHit()
          burst(g, ecx, ecy, 20, { speed: 140, color: '224,189,134', glow: true })
          hooks.onToast?.({ key: 'enemyDefeated' })
        }
      }
    } else if (!wasGround && vyBefore > 420) {
      p.squash = Math.min(0.24, vyBefore / 3000)
      sfx.land()
      burst(g, p.x + p.w / 2, p.y + p.h, 8, {
        angle: -Math.PI / 2,
        spread: 2.6,
        speed: 70,
        color: '200,170,120',
        life: 0.5,
        grav: 200,
      })
    }
  }

  if (p.onGround && Math.abs(p.vx) > 10) {
    const old = p.walkPhase
    p.walkPhase += Math.abs(p.vx) * dt * 0.055
    if (Math.floor(old / Math.PI) !== Math.floor(p.walkPhase / Math.PI)) sfx.step()
    if (Math.abs(p.vx) > WALK + 20 && Math.random() < dt * 18)
      burst(g, p.x + p.w / 2 - p.face * 8, p.y + p.h, 1, {
        angle: -Math.PI / 2 - p.face * 0.6,
        spread: 0.6,
        speed: 50,
        color: '200,170,120',
        life: 0.5,
        size: 2,
      })
  }

  if (g.mode !== 'play') {
    input.interactPressed = false
    return
  }

  // Update & collide with Enemies
  const hb = { x: p.x + 5, y: p.y + 6, w: p.w - 10, h: p.h - 8 }
  for (const e of g.enemies) {
    if (!e.alive) continue
    if (e.stunT > 0) {
      if (!frozen) e.stunT = Math.max(0, e.stunT - dt)
      continue
    }
    if (!frozen) {
      if (e.type === 'scarab' || e.type === 'ushabti') {
        const chaseBoost =
          e.type === 'ushabti' && Math.abs(p.x - e.x) < 240 && Math.abs(p.y - e.y) < 80 ? 1.45 : 1
        e.x += e.vx * chaseBoost * dt
        if (e.x < e.minX) {
          e.x = e.minX
          e.vx = Math.abs(e.vx)
        } else if (e.x > e.maxX) {
          e.x = e.maxX
          e.vx = -Math.abs(e.vx)
        }
      } else if (e.type === 'ba' || e.type === 'apophis') {
        e.x += e.vx * dt
        if (e.x < e.minX) {
          e.x = e.minX
          e.vx = Math.abs(e.vx)
        } else if (e.x > e.maxX) {
          e.x = e.maxX
          e.vx = -Math.abs(e.vx)
        }
        e.phase += dt * (e.type === 'apophis' ? 4.2 : 3.0)
        e.y = e.baseY + Math.sin(e.phase) * (e.amp || 34)
      } else if (e.type === 'cobra') {
        e.fireTimer += dt
        if (e.fireTimer >= e.period) {
          e.fireTimer = 0
          if (Math.abs(p.x - e.x) < 620) {
            g.projectiles.push({
              x: e.dir > 0 ? e.x + e.w : e.x - 10,
              y: e.y + 14,
              vx: e.dir * 290,
              r: 6,
              life: 0,
              max: 2.2,
            })
          }
        }
      }
    }

    const ehb = { x: e.x + 3, y: e.y + 3, w: e.w - 6, h: e.h - 6 }
    if (overlap(hb, ehb)) {
      // Stomp or jump on top of scarab / ba
      const isFallingOnTop = p.vy > 60 && prevBottom <= e.y + 14 && e.type !== 'cobra'
      if (sk.stompActive || isFallingOnTop) {
        e.stunT = 5.5
        g.enemiesDefeated++
        p.vy = -JUMP_V * 0.72
        sk.stompActive = false
        sfx.enemyHit()
        burst(g, e.x + e.w / 2, e.y + e.h / 2, 18, { speed: 130, color: '224,189,134', glow: true })
        hooks.onToast?.({ key: 'enemyDefeated' })
      } else if (sk.dashT > 0) {
        // Dashing through stuns minor enemies
        e.stunT = 3.5
        sfx.enemyHit()
        burst(g, e.x + e.w / 2, e.y + e.h / 2, 12, { speed: 110, color: '22,166,160', glow: true })
      } else {
        hurtOrDie(g, hooks)
        if (g.dead > 0) return
      }
    }
  }

  // Update Projectiles
  for (let i = g.projectiles.length - 1; i >= 0; i--) {
    const pr = g.projectiles[i]
    if (!frozen) {
      pr.x += pr.vx * dt
      pr.life += dt
    }
    if (pr.life >= pr.max) {
      g.projectiles.splice(i, 1)
      continue
    }
    const phb = { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 }
    if (overlap(hb, phb)) {
      g.projectiles.splice(i, 1)
      hurtOrDie(g, hooks)
      if (g.dead > 0) return
    }
  }

  for (const s of lv.spikes) if (overlap(hb, s.hit)) return hurtOrDie(g, hooks)
  for (const f of lv.fires) if (fireState(f, g.t, sk.chantT).active && overlap(hb, f.hit)) return hurtOrDie(g, hooks)
  if (p.y > 620) return hurtOrDie(g, hooks, true)

  // Check Artifact discovery in current level
  const pcx = p.x + p.w / 2
  const pcy = p.y + p.h / 2
  for (const placement of lv.artifacts) {
    if (g.collected.has(placement.id)) continue
    const dx = Math.abs(pcx - placement.x)
    const dy = Math.abs(pcy - placement.y)
    if (g.cooldown[placement.id]) {
      if (dx > 90 || dy > 90) g.cooldown[placement.id] = false
      continue
    }
    if (dx < 34 && dy < 46) {
      g.mode = 'discover'
      g.discover = { id: placement.id, t: 0, sent: false }
      p.vx = 0
      burst(g, placement.x, placement.y, 30, { speed: 140, color: '224,189,134', glow: true, life: 1 })
      input.interactPressed = false
      return
    }
  }

  const nearLever = lv.lever && !g.lever && Math.abs(pcx - lv.lever.x) < 56 && p.y > 300
  const nearGate = pcx > lv.gate.x + 40 && pcx < lv.gate.x + lv.gate.w - 40 && p.y > 300
  const nearMirror = g.mirrors.find((m) => Math.abs(pcx - m.x) < 52 && p.y > 300)

  if (input.interactPressed) {
    if (nearMirror) {
      nearMirror.currentAngle = (nearMirror.currentAngle + 1) % 3
      sfx.mirror()
      burst(g, nearMirror.x, G - 42, 14, { speed: 100, color: '224,189,134', glow: true })
      const allAligned = g.mirrors.every((m) => m.currentAngle === m.target)
      if (allAligned && !g.lever) {
        g.lever = true
        sfx.lever()
        g.shake = 5
        writeSave(g)
        hooks.onToast?.({ key: 'mirrorRotated' })
      }
    } else if (nearLever) {
      g.lever = true
      sfx.lever()
      g.shake = 5
      burst(g, lv.lever.x, G - 20, 16, { speed: 120, color: '22,166,160', glow: true })
      writeSave(g)
      hooks.onToast?.({ key: 'doorMechanism' })
    } else if (nearGate) {
      hooks.onGate?.()
    }
  }
  input.interactPressed = false

  const near = !!(nearLever || nearGate || nearMirror)
  if (near !== g.lastNear) {
    g.lastNear = near
    hooks.onNear?.(near)
  }

  // Checkpoints (also recharge Alabaster Shield!)
  for (let i = lv.checkpoints.length - 1; i > g.cp; i--) {
    if (p.x > lv.checkpoints[i] && p.onGround) {
      g.cp = i
      const restoredShield = g.collected.has('vessel') && !sk.shieldActive
      if (g.collected.has('vessel')) sk.shieldActive = true
      sfx.checkpoint()
      burst(g, lv.checkpoints[i] + 6, G - 40, 14, { speed: 80, color: '22,166,160', glow: true })
      if (restoredShield) hooks.onToast?.({ key: 'shieldRestored' })
      writeSave(g)
      break
    }
  }

  let zi = 0
  for (let i = 0; i < lv.zones.length; i++) if (pcx >= lv.zones[i].start) zi = i
  if (zi !== g.zone) {
    g.zone = zi
    hooks.onZone?.(lv.zones[zi])
  }

  const pr = getPrompt(g, nearLever, nearGate, nearMirror)
  if (pr !== g.lastPrompt) {
    g.lastPrompt = pr
    hooks.onPrompt?.(pr)
  }

  g.saveTimer += dt
  if (g.saveTimer > 5) {
    g.saveTimer = 0
    writeSave(g)
  }
}

export function triggerGateSequence(g) {
  g.mode = 'gate'
  g.gate = { t: 0, lit: 0, rumble: false, sent: false }
}
