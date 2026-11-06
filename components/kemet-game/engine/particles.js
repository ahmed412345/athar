export function burst(g, x, y, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = o.angle != null ? o.angle + (Math.random() - 0.5) * (o.spread ?? 1) : Math.random() * Math.PI * 2
    const sp = (o.speed ?? 120) * (0.4 + Math.random() * 0.8)
    g.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0,
      max: (o.life ?? 0.8) * (0.6 + Math.random() * 0.6),
      size: (o.size ?? 2.5) * (0.6 + Math.random() * 0.8),
      color: o.color ?? '224,189,134',
      grav: o.grav ?? 0,
      glow: !!o.glow,
    })
  }
  if (g.particles.length > 420) g.particles.splice(0, g.particles.length - 420)
}

export function spawnAfterimage(g) {
  const p = g.player
  g.afterimages.push({
    x: p.x,
    y: p.y,
    w: p.w,
    h: p.h,
    face: p.face,
    life: 0,
    max: 0.26,
    color: p.stompActive ? '22,166,160' : '224,189,134',
  })
  if (g.afterimages.length > 16) g.afterimages.shift()
}
