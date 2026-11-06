import { G } from '../data/palette'
import { getLevel } from '../data/levels'

export function createGame(save, requestedLevelId = null) {
  const levelId = requestedLevelId || save?.level || 1
  const lv = getLevel(levelId)
  const isSameLevelAsSave = save && save.level === levelId
  const cp = isSameLevelAsSave ? Math.min(save.cp ?? 0, lv.checkpoints.length - 1) : 0
  const lever = isSameLevelAsSave ? !!save.lever : false
  const collected = new Set(save?.collected ?? [])

  // Ensure if the player jumps directly to Level 2 or Level 3, earlier levels' artifacts are granted so skills work
  if (levelId >= 2) {
    collected.add('amulet')
    collected.add('vessel')
    collected.add('scarab')
  }
  if (levelId >= 3) {
    collected.add('statuette')
    collected.add('papyrus')
  }

  const unlockedLevels = new Set(save?.unlockedLevels ?? [1])
  unlockedLevels.add(levelId)

  return {
    levelId,
    levelData: lv,
    unlockedLevels: [...unlockedLevels],
    t: 0,
    vt: 0,
    mode: 'play',
    elapsed: save?.elapsed ?? 0,
    deaths: save?.deaths ?? 0,
    enemiesDefeated: save?.enemiesDefeated ?? 0,
    completed: false,
    collected,
    cp,
    lever,
    doorP: lever ? 1 : 0,
    leverAnim: lever ? 1 : 0,
    doorRect: lv.door
      ? { x: lv.door.x, y: lever ? lv.door.y - lv.door.h + 10 : lv.door.y, w: lv.door.w, h: lv.door.h }
      : null,
    movers: lv.movers.map((m) => ({ x: m.x, y: m.y, w: m.w, h: 18, dx: 0, dy: 0, py: m.y })),
    crumbling: (lv.crumbling || []).map((c) => ({
      ...c,
      h: 18,
      state: 'solid', // 'solid' | 'shaking' | 'broken'
      timer: 0,
    })),
    plates: (lv.plates || []).map((pl) => ({
      ...pl,
      pressed: lever && pl.opensDoor,
      anim: lever && pl.opensDoor ? 1 : 0,
    })),
    mirrors: (lv.mirrors || []).map((m) => ({
      ...m,
      currentAngle: m.angle,
    })),
    enemies: (lv.enemies || []).map((e) => ({
      ...e,
      startX: e.x,
      startY: e.y,
      w: e.type === 'ushabti' ? 28 : e.type === 'cobra' ? 28 : 30,
      h: e.type === 'ushabti' ? 54 : e.type === 'cobra' ? 48 : 24,
      stunT: 0,
      fireTimer: e.offset || 0,
      phase: Math.random() * Math.PI * 2,
      alive: true,
    })),
    projectiles: [],
    // Skill runtime states
    skills: {
      visionT: 0,
      visionCd: 0,
      dashT: 0,
      dashCd: 0,
      airDashed: false,
      stompActive: false,
      chantT: 0,
      chantCd: 0,
      shieldActive: collected.has('vessel'),
      invulnT: 0,
    },
    player: {
      x: lv.checkpoints[cp] || 80,
      y: G - 59,
      w: 26,
      h: 58,
      vx: 0,
      vy: 0,
      face: 1,
      onGround: true,
      groundPlat: null,
      coyote: 0,
      jumpBuf: 0,
      walkPhase: 0,
      runHold: 0,
      squash: 0,
      collectT: 0,
      celebrate: false,
      inWind: false,
    },
    cam: { x: 0, look: 0, init: false },
    dead: 0,
    respawned: true,
    cooldown: {},
    discover: null,
    gate: null,
    gateOpen: 0,
    quizCleared: false,
    shake: 0,
    darkness: lv.baseDarkness || 0,
    fakeReveal: 0,
    particles: [],
    afterimages: [],
    shockwaves: [],
    motes: Array.from({ length: 48 }, () => ({
      x: Math.random() * 1400,
      y: Math.random() * 700,
      z: 0.3 + Math.random() * 0.9,
      s: 0.6 + Math.random() * 1.6,
      ph: Math.random() * 6.28,
    })),
    zone: -1,
    lastPrompt: undefined,
    lastNear: false,
    saveTimer: 0,
    isTouch: false,
    vw: 960,
  }
}
