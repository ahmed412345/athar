'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Cinzel, Cairo } from 'next/font/google'
import { useLocale, useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/routing'
import {
  Pause,
  Play,
  Volume2,
  VolumeX,
  RotateCcw,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsUp,
  Hand,
  Sparkles,
  Lock,
  Clock,
  Trophy,
  Globe,
} from 'lucide-react'

const cinzel = Cinzel({ subsets: ['latin'], weight: ['500', '700'], variable: '--font-cinzel' })
const cairo = Cairo({ subsets: ['arabic', 'latin'], weight: ['400', '600', '700'], variable: '--font-cairo' })

/* ============================================================
   PALETTE
   ============================================================ */
const C = {
  black: '#050707',
  charcoal: '#101412',
  gold: '#C5A06A',
  champagne: '#E0BD86',
  turquoise: '#16A6A0',
  ivory: '#E8E2D8',
  gray: '#AAA9A3',
  bronze: '#705337',
}

/* ============================================================
   ARTIFACT DATA
   ============================================================ */
const ARTIFACTS = [
  {
    id: 'amulet',
    img: '/kemet/amulet.png',
    x: 1875,
    y: 130,
    ar: 'تميمة عين الوجات',
    en: 'Ancient Amulet — Wedjat Eye',
    categoryAr: 'تميمة حماية',
    period: 'انتشرت من الدولة القديمة حتى العصر المتأخر (نحو 2686 – 332 ق.م)',
    material: 'فاينس (عجينة كوارتز مزججة)',
    desc: 'كانت تمائم عين الوجات من أكثر التمائم شيوعًا في مصر القديمة، وارتبطت بالحماية والشفاء والكمال. لبسها الأحياء، ووُضعت بين لفائف المومياوات لحماية المتوفى في رحلته.',
    fact: 'الفاينس ليس خزفًا حقيقيًا، بل عجينة من الكوارتز المطحون تُكوّن طبقتها الزجاجية الفيروزية بنفسها عند الحرق.',
    echo: 'عين الحماية — رمز الشفاء والكمال',
  },
  {
    id: 'vessel',
    img: '/kemet/vessel.png',
    x: 2755,
    y: 172,
    ar: 'إناء احتفالي',
    en: 'Ceremonial Vessel',
    categoryAr: 'أوانٍ طقسية',
    period: 'من الدولة القديمة إلى الدولة الحديثة',
    material: 'كالسيت (الألباستر المصري)',
    desc: 'برع المصريون في نحت الأواني الحجرية منذ عصور ما قبل الأسرات. واستُخدمت أواني الكالسيت لحفظ الزيوت العطرية والمراهم، ولتقديم القرابين في الطقوس الدينية والجنائزية.',
    fact: 'كان الحرفيون يجوّفون الأواني بمثاقب يدوية ورمل كاشط، وقد يستغرق الإناء الواحد أسابيع من العمل الدقيق.',
    echo: 'يد الحرفي — أسابيع من النحت والصقل',
  },
  {
    id: 'scarab',
    img: '/kemet/scarab.png',
    x: 3510,
    y: 398,
    ar: 'الجعران',
    en: 'Scarab',
    categoryAr: 'تميمة رمزية',
    period: 'انتشر بكثرة منذ الدولة الوسطى (نحو 2055 ق.م) فصاعدًا',
    material: 'حجر الستياتيت المزجج',
    desc: 'ارتبط الجعران بالإله خبري، رمز الشمس المشرقة والتجدد؛ إذ رأى المصريون في دحرجة الخنفساء لكرة الطين صورةً لدحرجة قرص الشمس عبر السماء كل صباح.',
    fact: 'استُخدمت الجعارين أيضًا أختامًا تُنقش على قاعدتها الأسماء والألقاب، وأصدر الملك أمنحتب الثالث جعارين تذكارية تسجّل أحداث عهده.',
    echo: 'خبري — الشمس المشرقة كل صباح',
  },
  {
    id: 'statuette',
    img: '/kemet/statuette.png',
    x: 5020,
    y: 130,
    ar: 'تمثال صغير',
    en: 'Small Statuette',
    categoryAr: 'نحت صغير',
    period: 'مستوحى من فن الدولة الوسطى',
    material: 'خشب مطلي بألوان طبيعية',
    desc: 'نحت الفنانون المصريون تماثيل صغيرة لأصحاب المقابر، تتميز بتقدّم القدم اليسرى الذي يمنح الشكل ثباتًا وحيوية، ووُضعت في المقابر لضمان حضور صاحبها في العالم الآخر.',
    fact: 'اتّبع الفنانون شبكة من المربعات لضبط نسب الجسم، مما يفسّر الاتساق المدهش في أشكال التماثيل عبر قرون طويلة.',
    echo: 'شبكة النحّات — نسب ثابتة عبر القرون',
  },
  {
    id: 'papyrus',
    img: '/kemet/papyrus.png',
    x: 5790,
    y: 142,
    ar: 'قطعة بردي',
    en: 'Papyrus Fragment',
    categoryAr: 'نص مكتوب',
    period: 'استُخدم البردي منذ نحو 3000 ق.م ولآلاف السنين بعدها',
    material: 'ألياف نبات البردي وحبر الكربون والمغرة الحمراء',
    desc: 'صُنعت أوراق البردي من شرائح ساق النبات المرصوصة في طبقتين متعامدتين، ثم تُضغط وتُجفف. وكتب عليها الكتبة بالخط الهيراطيقي نصوصًا أدبية وإدارية ودينية.',
    fact: 'من أقدم البرديات المكتوبة المعروفة برديات وادي الجرف من عهد الملك خوفو، وهي يوميات تصف نقل الحجارة لبناء الهرم الأكبر.',
    echo: 'قلم الكاتب — حبر الكربون على البردي',
  },
]

const GUARDIAN = {
  id: 'guardian',
  img: '/kemet/guardian.png',
  ar: 'حارس أسرار كيميت',
  en: 'Guardian of Kemet',
  categoryAr: 'الكنز الختامي',
  period: 'كنز رمزي مستوحى من الصدريات المجنّحة في الدولتين الوسطى والحديثة',
  material: 'ذهب مطعّم باللازورد والعقيق والفيروز',
  desc: 'حين اكتملت القطع الخمس، استيقظت بوابة الزمن وكشفت عن حارسها: صدرية ذهبية مجنحة يتوسطها قرص الشمس، تحرس ذاكرة كيميت وأسرارها.',
  fact: 'كان اللازورد يُستورد إلى مصر القديمة من جبال بدخشان في أفغانستان الحالية، عبر طرق تجارية تمتد آلاف الكيلومترات.',
  echo: 'جناحا الحماية — شمس كيميت الخالدة',
}

/* ============================================================
   LEVEL — THE LOST TEMPLE
   ============================================================ */
const VIEW_H = 540
const G = 440
const WORLD_W = 7500
const STEP = 1 / 120
const GRAVITY = 2100
const JUMP_V = 760
const JUMP_CUT = -360
const WALK = 230
const RUN = 340

function mulberry(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const solid = (x, y, w, h, kind = 'block') => ({ x, y, w, h, kind, glyphs: [] })
const SOLIDS = [
  solid(-100, G, 1250, 220),
  solid(520, 385, 120, 55),
  solid(760, 340, 140, 100),
  solid(1260, G, 900, 220),
  solid(2300, G, 260, 220),
  solid(2960, G, 1000, 220),
  solid(3460, 220, 300, 110),
  solid(3560, 330, 200, 110),
  solid(4100, G, 700, 220),
  solid(5000, G, 600, 220),
  solid(5960, G, 1600, 220),
  solid(4100, -300, 1860, 360, 'ceiling'),
]

const LEDGES = [
  { x: 1450, y: 340, w: 120 },
  { x: 1620, y: 250, w: 120 },
  { x: 1800, y: 170, w: 150 },
  { x: 2700, y: 210, w: 110 },
  { x: 4620, y: 340, w: 100 },
  { x: 4780, y: 250, w: 110 },
  { x: 4960, y: 170, w: 120 },
  { x: 5740, y: 180, w: 100 },
]

const MOVERS = [
  { x: 2570, y: 400, w: 120, ax: 260, ay: -80, period: 4.6, phase: 0 },
  { x: 3330, y: 400, w: 110, ax: 0, ay: -165, period: 4.2, phase: 0 },
  { x: 5610, y: 400, w: 100, ax: 130, ay: 0, period: 3.4, phase: 0 },
  { x: 5850, y: 420, w: 100, ax: 0, ay: -160, period: 3.6, phase: Math.PI },
]

const SPIKES = [
  { x: 2420, w: 50 },
  { x: 3090, w: 60 },
  { x: 5300, w: 60 },
].map((s) => ({ ...s, hit: { x: s.x + 3, y: G - 16, w: s.w - 6, h: 16 } }))

const FIRES = [
  { x: 4330, period: 2.6, on: 1.1, offset: 0 },
  { x: 4520, period: 2.6, on: 1.1, offset: 1.3 },
].map((f) => ({ ...f, hit: { x: f.x + 5, y: G - 140, w: 26, h: 140 } }))

const FAKE_WALL = { x: 3460, y: 330, w: 100, h: 110 }
const DOOR = { x: 5440, y: 60, w: 50, h: 380 }
const LEVER = { x: 5200 }
const GATE = { x: 6860, w: 340, cx: 7030, doorL: 6930, doorR: 7130 }
const CHECKPOINTS = [80, 2320, 2990, 4130, 5040, 6000]
const TORCHES_DARK = [4200, 4450, 4700, 5060, 5320, 5560, 5800]
const BRAZIERS = [140, 560, 6620, 7340]
const ZONES = [
  { n: '01', start: 0, en: 'THE TEMPLE ENTRANCE', ar: 'مدخل المعبد', key: '01' },
  { n: '02', start: 2160, en: 'THE BROKEN CORRIDOR', ar: 'الممر المحطّم', key: '02' },
  { n: '03', start: 4060, en: 'THE HIDDEN CHAMBERS', ar: 'الغرف الخفية', key: '03' },
  { n: '04', start: 5960, en: 'THE GATE OF TIME', ar: 'بوابة الزمن', key: '04' },
]

;(function decorate() {
  const rnd = mulberry(7)
  for (const s of SOLIDS) {
    if (s.kind !== 'block') continue
    if (s.y === G && s.w >= 200) {
      for (let x = s.x + 30; x < s.x + s.w - 20; x += 44) s.glyphs.push({ x, y: s.y + 58, t: Math.floor(rnd() * 7), s: 22 })
    } else if (s.h >= 100) {
      for (let y = s.y + 34; y < s.y + s.h - 14; y += 36)
        for (let x = s.x + 26; x < s.x + s.w - 16; x += 40) s.glyphs.push({ x, y, t: Math.floor(rnd() * 7), s: 20 })
    }
  }
})()

const WALL_GLYPHS = (() => {
  const rnd = mulberry(21)
  const out = []
  for (const row of [150, 190, 340]) for (let x = 4130; x < 5940; x += 34) out.push({ x, y: row, t: Math.floor(rnd() * 7), s: 18 })
  return out
})()

/* ============================================================
   SAVE
   ============================================================ */
const SAVE_KEY = 'kemet-gate-of-time-save-v1'
const MUTE_KEY = 'kemet-gate-of-time-muted'

function readSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')
    if (s && Array.isArray(s.collected)) return s
  } catch {}
  return null
}
function writeSave(g) {
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        collected: [...g.collected],
        cp: g.cp,
        elapsed: g.elapsed,
        lever: g.lever,
        deaths: g.deaths,
        completed: !!g.completed,
        savedAt: Date.now(),
      }),
    )
  } catch {}
}
function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY)
  } catch {}
}

/* ============================================================
   AUDIO — synthesized, no files required
   ============================================================ */
const audio = { ctx: null, master: null, noiseBuf: null, muted: false }

function ensureAudio() {
  if (typeof window === 'undefined') return
  if (!audio.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    audio.ctx = new AC()
    audio.master = audio.ctx.createGain()
    audio.master.gain.value = 0.55
    audio.master.connect(audio.ctx.destination)
    const len = audio.ctx.sampleRate * 2
    audio.noiseBuf = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate)
    const d = audio.noiseBuf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  }
  if (audio.ctx.state === 'suspended') audio.ctx.resume()
}

function tone({ f = 440, to, dur = 0.2, type = 'sine', vol = 0.08, delay = 0, attack = 0.01 }) {
  if (audio.muted || !audio.ctx) return
  const c = audio.ctx
  const t0 = c.currentTime + delay
  const o = c.createOscillator()
  const gn = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(f, t0)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur)
  gn.gain.setValueAtTime(0.0001, t0)
  gn.gain.exponentialRampToValueAtTime(vol, t0 + attack)
  gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(gn).connect(audio.master)
  o.start(t0)
  o.stop(t0 + dur + 0.05)
}

function noise({ dur = 0.1, vol = 0.08, freq = 800, q = 1, delay = 0, type = 'lowpass' }) {
  if (audio.muted || !audio.ctx || !audio.noiseBuf) return
  const c = audio.ctx
  const t0 = c.currentTime + delay
  const src = c.createBufferSource()
  src.buffer = audio.noiseBuf
  const flt = c.createBiquadFilter()
  flt.type = type
  flt.frequency.value = freq
  flt.Q.value = q
  const gn = c.createGain()
  gn.gain.setValueAtTime(0.0001, t0)
  gn.gain.exponentialRampToValueAtTime(vol, t0 + 0.01)
  gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  src.connect(flt).connect(gn).connect(audio.master)
  src.start(t0, Math.random())
  src.stop(t0 + dur + 0.05)
}

const sfx = {
  step: () => noise({ dur: 0.06, vol: 0.04, freq: 900 + Math.random() * 300, type: 'bandpass', q: 1.4 }),
  jump: () => tone({ f: 260, to: 520, dur: 0.16, type: 'triangle', vol: 0.05 }),
  land: () => noise({ dur: 0.12, vol: 0.08, freq: 260 }),
  hurt: () => {
    tone({ f: 240, to: 70, dur: 0.5, type: 'sawtooth', vol: 0.04 })
    noise({ dur: 0.3, vol: 0.06, freq: 500 })
  },
  discover: () =>
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone({ f, dur: 1.3, vol: 0.045, delay: i * 0.11, attack: 0.02 })),
  collect: () => {
    tone({ f: 1046.5, dur: 0.5, vol: 0.05 })
    tone({ f: 1567.98, dur: 0.8, vol: 0.035, delay: 0.08 })
  },
  chime: (i) => tone({ f: [523.25, 587.33, 659.25, 783.99, 880][i - 1] || 660, dur: 1.1, vol: 0.05 }),
  lever: () => {
    noise({ dur: 0.3, vol: 0.09, freq: 400 })
    tone({ f: 110, to: 70, dur: 0.9, type: 'square', vol: 0.025 })
  },
  gate: () => {
    noise({ dur: 2.8, vol: 0.1, freq: 140 })
    tone({ f: 55, dur: 3, type: 'sawtooth', vol: 0.04, attack: 0.4 })
    ;[261.63, 329.63, 392, 523.25].forEach((f, i) => tone({ f, dur: 3.4, vol: 0.03, delay: 1.6 + i * 0.15, attack: 0.3 }))
  },
  locked: () => tone({ f: 180, to: 130, dur: 0.3, type: 'square', vol: 0.035 }),
  checkpoint: () => tone({ f: 880, dur: 0.45, vol: 0.035 }),
}

/* ============================================================
   GAME STATE
   ============================================================ */
function createGame(save) {
  const cp = save?.cp ?? 0
  const lever = !!save?.lever
  return {
    t: 0,
    vt: 0,
    mode: 'play',
    elapsed: save?.elapsed ?? 0,
    deaths: save?.deaths ?? 0,
    completed: false,
    collected: new Set(save?.collected ?? []),
    cp,
    lever,
    doorP: lever ? 1 : 0,
    leverAnim: lever ? 1 : 0,
    doorRect: { x: DOOR.x, y: lever ? DOOR.y - DOOR.h + 10 : DOOR.y, w: DOOR.w, h: DOOR.h },
    movers: MOVERS.map((m) => ({ x: m.x, y: m.y, w: m.w, h: 18, dx: 0, dy: 0, py: m.y })),
    player: {
      x: CHECKPOINTS[cp],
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
    },
    cam: { x: 0, look: 0, init: false },
    dead: 0,
    respawned: true,
    cooldown: {},
    discover: null,
    gate: null,
    gateOpen: 0,
    shake: 0,
    darkness: 0,
    fakeReveal: 0,
    particles: [],
    motes: Array.from({ length: 46 }, () => ({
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

const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t))

function burst(g, x, y, n, o = {}) {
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
  if (g.particles.length > 400) g.particles.splice(0, g.particles.length - 400)
}

function fireState(f, t) {
  const ph = (t + f.offset) % f.period
  return { active: ph < f.on, warn: ph > f.period - 0.5, ph }
}

function die(g) {
  if (g.dead > 0 || g.mode !== 'play') return
  g.dead = 1
  g.respawned = false
  g.deaths++
  const p = g.player
  sfx.hurt()
  burst(g, p.x + p.w / 2, Math.min(p.y + p.h / 2, 520), 26, { speed: 160, color: '197,160,106', life: 0.9, glow: true })
}

function respawn(g) {
  const p = g.player
  p.x = CHECKPOINTS[g.cp]
  p.y = G - p.h - 1
  p.vx = 0
  p.vy = 0
  p.groundPlat = null
  p.onGround = true
  p.face = 1
  g.respawned = true
}

function getPrompt(g, nearLever, nearGate) {
  const p = g.player
  const x = p.x
  const T = g.isTouch
  const has = (id) => g.collected.has(id)
  if (g.mode !== 'play') return null
  if (nearLever) return T ? 'leverTouch' : 'leverKey'
  if (nearGate) return T ? 'gateTouch' : 'gateKey'
  if (!g.lever && x > 5330 && x < 5440) return 'doorClosed'
  if (x < 380) return T ? 'moveTouch' : 'moveKey'
  if (x < 1000) return T ? 'jumpTouch' : 'jumpKey'
  if (x < 1320) return T ? 'runTouch' : 'runKey'
  if (x < 1960 && !has('amulet')) return 'amuletHint'
  if (x > 2330 && x < 2470) return 'spikesHint'
  if (x > 2470 && x < 2600) return 'platformHint'
  if (x > 3200 && x < 3460 && !has('scarab')) return 'scarabHint'
  if (x > 4140 && x < 4300) return 'flamesHint'
  return null
}

function updateGate(g, dt, hooks) {
  const gt = g.gate
  const p = g.player
  gt.t += dt
  const lit = gt.t > 0.6 ? Math.min(5, Math.floor((gt.t - 0.6) / 0.45) + 1) : 0
  if (lit > gt.lit) {
    gt.lit = lit
    sfx.chime(lit)
    burst(g, GATE.cx - 80 + (lit - 1) * 40, 140, 14, { speed: 90, color: '22,166,160', glow: true, life: 0.9 })
  }
  if (gt.t > 3.1) {
    if (!gt.rumble) {
      gt.rumble = true
      sfx.gate()
    }
    g.gateOpen = Math.min(1, (gt.t - 3.1) / 2.4)
    if (g.gateOpen < 1) g.shake = Math.max(g.shake, 4)
  }
  let dir = 0
  if (gt.t > 5.6) {
    const target = GATE.cx - p.w / 2
    if (Math.abs(p.x - target) > 6) dir = Math.sign(target - p.x)
    else p.celebrate = true
  } else {
    p.face = Math.sign(GATE.cx - (p.x + p.w / 2)) || 1
  }
  if (gt.t > 8.4 && !gt.sent) {
    gt.sent = true
    hooks.onTreasure?.()
  }
  return dir
}

function update(g, input, dt, hooks) {
  const p = g.player
  g.elapsed += dt

  if (g.mode === 'discover') {
    g.discover.t += dt
    if (!g.discover.sent && g.discover.t > 0.8) {
      g.discover.sent = true
      hooks.onDiscover?.(g.discover.id)
    }
    input.jumpPressed = false
    input.interactPressed = false
    return
  }

  g.t += dt
  for (let i = 0; i < MOVERS.length; i++) {
    const m = MOVERS[i]
    const st = g.movers[i]
    const s = 0.5 - 0.5 * Math.cos((g.t / m.period) * Math.PI * 2 + m.phase)
    const nx = m.x + m.ax * s
    const ny = m.y + m.ay * s
    st.dx = nx - st.x
    st.dy = ny - st.y
    st.py = st.y
    st.x = nx
    st.y = ny
  }

  if (g.lever && g.doorP < 1) {
    g.doorP = Math.min(1, g.doorP + dt / 1.8)
    g.shake = Math.max(g.shake, 2)
  }
  g.doorRect.y = DOOR.y - g.doorP * (DOOR.h - 10)

  if (g.dead > 0) {
    g.dead -= dt
    if (g.dead < 0.5 && !g.respawned) respawn(g)
    if (g.dead < 0) g.dead = 0
    input.jumpPressed = false
    input.interactPressed = false
    return
  }

  let dir = 0
  if (g.mode === 'play' && p.collectT <= 0) dir = (input.right ? 1 : 0) - (input.left ? 1 : 0)
  if (p.collectT > 0) p.collectT -= dt
  if (g.mode === 'gate') dir = updateGate(g, dt, hooks)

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
  if (!input.jump && p.vy < JUMP_CUT) p.vy = JUMP_CUT
  p.vy = Math.min(p.vy + GRAVITY * dt, 1100)

  const ox = p.x
  const oy = p.y
  if (p.groundPlat) {
    p.x += p.groundPlat.dx
    p.y += p.groundPlat.dy
  }

  const solids = SOLIDS
  const door = g.doorP < 1 ? g.doorRect : null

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
  }
  for (const s of solids) resolveX(s)
  if (door) resolveX(door)
  p.x = clamp(p.x, 0, WORLD_W - 60 - p.w)

  const prevBottom = p.y + p.h
  const vyBefore = p.vy
  const wasGround = p.onGround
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
    for (const l of LEDGES) {
      if (prevBottom <= l.y + 2 && bottom >= l.y && p.x + p.w > l.x + 3 && p.x < l.x + l.w - 3) {
        p.y = l.y - p.h
        p.vy = 0
        p.onGround = true
      }
    }
    for (const m of g.movers) {
      if (prevBottom <= Math.max(m.y, m.py) + 3 && p.y + p.h >= m.y && p.x + p.w > m.x + 3 && p.x < m.x + m.w - 3) {
        p.y = m.y - p.h
        p.vy = 0
        p.onGround = true
        p.groundPlat = m
      }
    }
  }

  if (p.onGround && !wasGround && vyBefore > 420) {
    p.squash = Math.min(0.24, vyBefore / 3000)
    sfx.land()
    burst(g, p.x + p.w / 2, p.y + p.h, 8, { angle: -Math.PI / 2, spread: 2.6, speed: 70, color: '200,170,120', life: 0.5, grav: 200 })
  }

  if (p.onGround && Math.abs(p.vx) > 10) {
    const old = p.walkPhase
    p.walkPhase += Math.abs(p.vx) * dt * 0.055
    if (Math.floor(old / Math.PI) !== Math.floor(p.walkPhase / Math.PI)) sfx.step()
    if (Math.abs(p.vx) > WALK + 20 && Math.random() < dt * 18)
      burst(g, p.x + p.w / 2 - p.face * 8, p.y + p.h, 1, { angle: -Math.PI / 2 - p.face * 0.6, spread: 0.6, speed: 50, color: '200,170,120', life: 0.5, size: 2 })
  }

  if (g.mode !== 'play') {
    input.interactPressed = false
    return
  }

  const hb = { x: p.x + 5, y: p.y + 6, w: p.w - 10, h: p.h - 8 }
  for (const s of SPIKES) if (overlap(hb, s.hit)) return die(g)
  for (const f of FIRES) if (fireState(f, g.t).active && overlap(hb, f.hit)) return die(g)
  if (p.y > 620) return die(g)

  const pcx = p.x + p.w / 2
  const pcy = p.y + p.h / 2
  for (const a of ARTIFACTS) {
    if (g.collected.has(a.id)) continue
    const dx = Math.abs(pcx - a.x)
    const dy = Math.abs(pcy - a.y)
    if (g.cooldown[a.id]) {
      if (dx > 90 || dy > 90) g.cooldown[a.id] = false
      continue
    }
    if (dx < 34 && dy < 46) {
      g.mode = 'discover'
      g.discover = { id: a.id, t: 0, sent: false }
      p.vx = 0
      burst(g, a.x, a.y, 30, { speed: 140, color: '224,189,134', glow: true, life: 1 })
      input.interactPressed = false
      return
    }
  }

  const nearLever = !g.lever && Math.abs(pcx - LEVER.x) < 56 && p.y > 300
  const nearGate = pcx > GATE.x + 40 && pcx < GATE.x + GATE.w - 40 && p.y > 300
  if (input.interactPressed) {
    if (nearLever) {
      g.lever = true
      sfx.lever()
      g.shake = 5
      burst(g, LEVER.x, G - 20, 16, { speed: 120, color: '22,166,160', glow: true })
      writeSave(g)
      hooks.onToast?.({ key: 'doorMechanism' })
    } else if (nearGate) {
      hooks.onGate?.()
    }
  }
  input.interactPressed = false

  const near = nearLever || nearGate
  if (near !== g.lastNear) {
    g.lastNear = near
    hooks.onNear?.(near)
  }

  for (let i = CHECKPOINTS.length - 1; i > g.cp; i--) {
    if (p.x > CHECKPOINTS[i] && p.onGround) {
      g.cp = i
      sfx.checkpoint()
      burst(g, CHECKPOINTS[i] + 6, G - 40, 14, { speed: 80, color: '22,166,160', glow: true })
      writeSave(g)
      break
    }
  }

  let zi = 0
  for (let i = 0; i < ZONES.length; i++) if (pcx >= ZONES[i].start) zi = i
  if (zi !== g.zone) {
    g.zone = zi
    hooks.onZone?.(ZONES[zi])
  }

  const pr = getPrompt(g, nearLever, nearGate)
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

function updateVisuals(g, dt, vw, vh) {
  g.vt += dt
  const p = g.player
  let tx
  let rate = 6
  if (g.mode === 'discover' && g.discover) {
    const a = ARTIFACTS.find((x) => x.id === g.discover.id)
    tx = a.x - vw / 2
    rate = 5
  } else if (g.mode === 'gate' || g.mode === 'end' || g.mode === 'treasure') {
    tx = GATE.cx - vw / 2
    rate = 2.5
  } else {
    g.cam.look += (p.face * Math.min(110, vw * 0.1) - g.cam.look) * (1 - Math.exp(-dt * 2))
    tx = p.x + p.w / 2 - vw / 2 + g.cam.look
  }
  tx = clamp(tx, 0, Math.max(0, WORLD_W - vw))
  const prevCam = g.cam.x
  if (!g.cam.init) {
    g.cam.x = tx
    g.cam.init = true
  } else g.cam.x += (tx - g.cam.x) * (1 - Math.exp(-dt * rate))
  const camDelta = g.cam.x - prevCam

  const cx = g.cam.x + vw / 2
  g.darkness = smooth(3980, 4200, cx) * (1 - smooth(5860, 6080, cx))
  g.shake *= Math.exp(-dt * 6)
  if (g.shake < 0.05) g.shake = 0
  p.squash *= Math.exp(-dt * 12)

  const inFake = overlap({ x: p.x, y: p.y, w: p.w, h: p.h }, { x: FAKE_WALL.x - 4, y: FAKE_WALL.y, w: FAKE_WALL.w + 4, h: FAKE_WALL.h })
  g.fakeReveal += ((inFake ? 1 : 0) - g.fakeReveal) * (1 - Math.exp(-dt * 6))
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

/* ============================================================
   RENDER HELPERS
   ============================================================ */
function buildAssets() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const x = c.getContext('2d')
  const rnd = mulberry(3)
  x.fillStyle = '#8c6c45'
  x.fillRect(0, 0, 256, 128)
  for (let row = 0; row < 4; row++) {
    const off = row % 2 ? 64 : 0
    for (let col = -1; col < 3; col++) {
      const bx = col * 128 + off
      const shade = 0.85 + rnd() * 0.3
      x.fillStyle = `rgba(${Math.round(150 * shade)},${Math.round(116 * shade)},${Math.round(76 * shade)},1)`
      x.fillRect(bx + 2, row * 32 + 2, 124, 28)
      const gr = x.createLinearGradient(0, row * 32, 0, row * 32 + 32)
      gr.addColorStop(0, 'rgba(255,230,180,0.18)')
      gr.addColorStop(1, 'rgba(40,25,10,0.22)')
      x.fillStyle = gr
      x.fillRect(bx + 2, row * 32 + 2, 124, 28)
    }
  }
  for (let i = 0; i < 2600; i++) {
    const v = rnd()
    x.fillStyle = v > 0.5 ? `rgba(255,225,170,${rnd() * 0.18})` : `rgba(30,18,8,${rnd() * 0.25})`
    x.fillRect(rnd() * 256, rnd() * 128, 1 + rnd() * 2, 1 + rnd() * 1.5)
  }
  x.strokeStyle = 'rgba(40,25,12,0.35)'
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
  const stone = ctx.createPattern(c, 'repeat')
  try {
    stone.setTransform(new DOMMatrix().scale(0.5))
  } catch {}
  const light = document.createElement('canvas')
  return { stone, light }
}

function drawGlyph(ctx, type, x, y, s) {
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

function carveGlyphs(ctx, list, L, R) {
  ctx.lineWidth = 1.6
  ctx.lineCap = 'round'
  ctx.strokeStyle = 'rgba(30,18,8,0.55)'
  for (const gl of list) if (gl.x > L && gl.x < R) drawGlyph(ctx, gl.t, gl.x, gl.y, gl.s)
  ctx.strokeStyle = 'rgba(255,225,170,0.22)'
  for (const gl of list) if (gl.x > L && gl.x < R) drawGlyph(ctx, gl.t, gl.x + 1, gl.y + 1, gl.s)
}

function drawWingedSun(ctx, x, y, s, alpha = 1) {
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

function drawFar(ctx, img, camX, vw, vh, alpha, fallbackTop) {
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

function drawMidColumn(ctx, x) {
  const w = 54
  const gr = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0)
  gr.addColorStop(0, '#3d2e1f')
  gr.addColorStop(0.35, '#6b5236')
  gr.addColorStop(1, '#17120c')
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

function drawBlock(ctx, s, A, L, R) {
  if (s.kind === 'ceiling') {
    ctx.fillStyle = A.stone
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
  ctx.fillStyle = A.stone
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
  if (s.glyphs.length) carveGlyphs(ctx, s.glyphs, L, R)
}

function drawLedge(ctx, l, A) {
  ctx.fillStyle = 'rgba(5,7,7,0.3)'
  ctx.fillRect(l.x + 8, l.y - 4, l.w, 8)
  ctx.fillStyle = A.stone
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
  gr.addColorStop(0, 'rgba(255,214,150,0.1)')
  gr.addColorStop(1, 'rgba(5,7,7,0.7)')
  ctx.fillStyle = gr
  ctx.fill()
  ctx.fillStyle = 'rgba(245,215,165,0.5)'
  ctx.fillRect(l.x, l.y, l.w, 6)
  ctx.fillStyle = 'rgba(5,7,7,0.35)'
  ctx.fillRect(l.x, l.y + 6, l.w, 1.5)
}

function drawMover(ctx, m, A, vt) {
  ctx.globalCompositeOperation = 'lighter'
  const gl = ctx.createRadialGradient(m.x + m.w / 2, m.y + 26, 2, m.x + m.w / 2, m.y + 26, 50)
  gl.addColorStop(0, 'rgba(22,166,160,0.35)')
  gl.addColorStop(1, 'rgba(22,166,160,0)')
  ctx.fillStyle = gl
  ctx.fillRect(m.x - 20, m.y - 20, m.w + 40, 100)
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = A.stone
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
  ctx.fillStyle = `rgba(22,166,160,${0.6 + Math.sin(vt * 3) * 0.25})`
  ctx.fillRect(m.x + 10, m.y + 11, m.w - 20, 2)
  ctx.beginPath()
  ctx.arc(m.x + m.w / 2, m.y + 24, 3, 0, Math.PI * 2)
  ctx.fill()
}

function drawSpikes(ctx, s) {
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

function drawFire(ctx, f, t, vt, i) {
  const st = fireState(f, t)
  ctx.fillStyle = '#1e1610'
  ctx.fillRect(f.x - 4, G - 4, 44, 6)
  ctx.fillStyle = C.bronze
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

function drawTorch(ctx, x, y, vt, i, brazier) {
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

function drawEntrance(ctx, A) {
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
    ctx.fillStyle = A.stone
    ctx.fill()
    ctx.fillStyle = 'rgba(8,10,9,0.42)'
    ctx.fill()
    ctx.fillStyle = 'rgba(197,160,106,0.3)'
    ctx.fillRect(a + 16, 90, b - a - 32, 4)
    ctx.lineWidth = 1.4
    ctx.strokeStyle = 'rgba(30,18,8,0.5)'
    for (let yy = 130; yy < 400; yy += 34) {
      drawGlyph(ctx, (yy / 34) % 7 | 0, a + (b - a) * 0.33, yy, 18)
      drawGlyph(ctx, ((yy / 34) + 3) % 7 | 0, a + (b - a) * 0.66, yy, 18)
    }
  }
  ctx.fillStyle = A.stone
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

function drawChamberWall(ctx, A, L, R) {
  const x0 = Math.max(4100, L)
  const x1 = Math.min(5960, R)
  if (x1 <= x0) return
  ctx.fillStyle = A.stone
  ctx.fillRect(x0, 60, x1 - x0, G - 60)
  ctx.fillStyle = 'rgba(8,10,9,0.66)'
  ctx.fillRect(x0, 60, x1 - x0, G - 60)
  ctx.fillStyle = 'rgba(197,160,106,0.22)'
  for (const yy of [118, 124, 220, 226, 300, 306]) ctx.fillRect(x0, yy, x1 - x0, 2)
  ctx.fillStyle = 'rgba(22,166,160,0.08)'
  ctx.fillRect(x0, 226, x1 - x0, 74)
  carveGlyphs(ctx, WALL_GLYPHS, L, R)
}

function drawGate(ctx, g, imgs, A, vt) {
  const { x, w, cx, doorL, doorR } = GATE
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
    ctx.fillStyle = A.stone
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
    ctx.fillStyle = A.stone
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
  ctx.fillStyle = A.stone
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

function drawExplorer(ctx, p, vt) {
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
  ctx.translate(cx, fy + (st === 'celebrate' ? 0 : 0))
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
    const gx = st === 'collect' ? hxF : hxF
    const gy = hyF - 6
    const gl = ctx.createRadialGradient(gx, gy, 1, gx, gy, 18)
    gl.addColorStop(0, 'rgba(255,236,190,0.95)')
    gl.addColorStop(1, 'rgba(224,189,134,0)')
    ctx.fillStyle = gl
    ctx.fillRect(gx - 20, gy - 20, 40, 40)
    ctx.globalCompositeOperation = 'source-over'
  }
  ctx.restore()
}

function drawArtifact(ctx, a, img, vt, i) {
  const bob = Math.sin(vt * 2.4 + i) * 5
  const x = a.x
  const y = a.y + bob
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

function render(ctx, g, imgs, A, vw, vh, S) {
  const vt = g.vt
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
  drawFar(ctx, imgs.far, camX, vw, vh, 1, '#3a2a18')
  if (dark > 0.01) drawFar(ctx, imgs.dark, camX, vw, vh, dark, '#0d1413')
  ctx.fillStyle = 'rgba(5,7,7,0.42)'
  ctx.fillRect(0, 0, vw, vh)

  ctx.save()
  ctx.translate(0, -camY)
  ctx.globalAlpha = 0.92
  const parM = 0.5
  const spM = 320
  for (let i = Math.floor((camX * parM - 200) / spM); ; i++) {
    const sx = i * spM - camX * parM + 80
    if (sx > vw + 100) break
    if (sx > -100) drawMidColumn(ctx, sx)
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

  if (L < 620) drawEntrance(ctx, A)
  if (R > 4100 && L < 5960) drawChamberWall(ctx, A, L, R)
  if (R > 6500) drawGate(ctx, g, imgs, A, vt)

  for (let i = 0; i < CHECKPOINTS.length; i++) {
    const x = CHECKPOINTS[i] + 6
    if (i === 0 || x < L || x > R) continue
    ctx.fillStyle = A.stone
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

  for (let i = 0; i < TORCHES_DARK.length; i++) {
    const x = TORCHES_DARK[i]
    if (x > L && x < R) drawTorch(ctx, x, 250, vt, i, false)
  }
  for (let i = 0; i < BRAZIERS.length; i++) {
    const x = BRAZIERS[i]
    if (x > L && x < R) drawTorch(ctx, x, G, vt, i + 10, true)
  }

  if (FAKE_WALL.x + 200 > L && FAKE_WALL.x - 200 < R) {
    ctx.fillStyle = '#0b0d0c'
    ctx.fillRect(FAKE_WALL.x, FAKE_WALL.y, FAKE_WALL.w, FAKE_WALL.h)
    ctx.globalCompositeOperation = 'lighter'
    const gl = ctx.createRadialGradient(3510, 400, 2, 3510, 400, 70)
    gl.addColorStop(0, 'rgba(22,166,160,0.35)')
    gl.addColorStop(1, 'rgba(22,166,160,0)')
    ctx.fillStyle = gl
    ctx.fillRect(FAKE_WALL.x, FAKE_WALL.y, FAKE_WALL.w, FAKE_WALL.h)
    ctx.globalCompositeOperation = 'source-over'
  }

  if (DOOR.x > L && DOOR.x < R) {
    const d = g.doorRect
    ctx.fillStyle = A.stone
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

  for (const s of SOLIDS) if (s.x < R && s.x + s.w > L) drawBlock(ctx, s, A, L, R)
  for (const l of LEDGES) if (l.x < R && l.x + l.w > L) drawLedge(ctx, l, A)
  for (const m of g.movers) if (m.x < R && m.x + m.w > L) drawMover(ctx, m, A, vt)

  if (LEVER.x > L && LEVER.x < R) {
    const x = LEVER.x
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

  for (const s of SPIKES) if (s.x < R && s.x + s.w > L) drawSpikes(ctx, s)
  for (let i = 0; i < FIRES.length; i++) if (FIRES[i].x < R && FIRES[i].x > L) drawFire(ctx, FIRES[i], g.t, vt, i)

  for (let i = 0; i < ARTIFACTS.length; i++) {
    const a = ARTIFACTS[i]
    if (g.collected.has(a.id) || a.x < L || a.x > R) continue
    drawArtifact(ctx, a, imgs[a.id], vt, i)
  }

  const p = g.player
  if (!(g.dead > 0.5)) drawExplorer(ctx, p, vt)

  for (const q of g.particles) {
    const a = 1 - q.life / q.max
    if (q.glow) ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = `rgba(${q.color},${a})`
    ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size)
    ctx.globalCompositeOperation = 'source-over'
  }

  if (FAKE_WALL.x + 200 > L && FAKE_WALL.x - 200 < R) {
    const f = FAKE_WALL
    ctx.globalAlpha = 1 - g.fakeReveal * 0.82
    ctx.fillStyle = A.stone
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
    hole(p.x + p.w / 2, p.y + p.h / 2, 230, 1)
    for (let i = 0; i < TORCHES_DARK.length; i++) hole(TORCHES_DARK[i], 236, 175 * (1 + Math.sin(vt * 11 + i) * 0.05), 0.95)
    for (const a of ARTIFACTS) if (!g.collected.has(a.id)) hole(a.x, a.y, 110, 0.9)
    for (const f of FIRES) if (fireState(f, g.t).active) hole(f.x + 18, G - 70, 170, 0.9)
    for (const m of g.movers) hole(m.x + m.w / 2, m.y + 10, 80, 0.6)
    if (!g.lever) hole(LEVER.x, G - 30, 80, 0.7)
    hole(FAKE_WALL.x + 50, FAKE_WALL.y + 50, 70, 0.4)
    ctx.drawImage(lc, 0, 0, vw, vh)

    ctx.globalCompositeOperation = 'lighter'
    for (let i = 0; i < TORCHES_DARK.length; i++) {
      const sx = TORCHES_DARK[i] - camX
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

  if (g.gate && g.gate.t > 5) {
    const a = clamp((g.gate.t - 5) / 3.4, 0, 1) * 0.85
    ctx.fillStyle = `rgba(246,227,191,${a})`
    ctx.fillRect(0, 0, vw, vh)
  }

  if (g.dead > 0) {
    const a = 1 - Math.abs(g.dead - 0.5) * 2
    ctx.fillStyle = `rgba(5,7,7,${clamp(a, 0, 1)})`
    ctx.fillRect(0, 0, vw, vh)
  }
}

/* ============================================================
   UI PIECES
   ============================================================ */
const fmtTime = (s) => {
  const m = Math.floor(s / 60)
  const ss = Math.floor(s % 60)
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
}

function KemetMark({ className = '' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <ellipse cx="16" cy="9" rx="5" ry="6.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="M16 15.5 V29 M7 16 H25" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}

function EchoScene({ id }) {
  const d = (delay, extra = {}) => ({ className: 'echo-draw', pathLength: 1, style: { animationDelay: `${delay}s` }, ...extra })
  const rays = (cx, cy, r1, r2, n = 16) => (
    <g className="echo-rays" style={{ transformOrigin: `${cx}px ${cy}px` }} opacity="0.45">
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2
        return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * r2} y2={cy + Math.sin(a) * r2} />
      })}
    </g>
  )
  const glyphs = [
    'M-12 0 Q0 -14 12 0 Q0 10 -12 0',
    'M-14 0 L-9 -5 L-4 0 L1 -5 L6 0 L11 -5',
    'M0 -4 L0 14 M-8 -4 L8 -4 M0 -4 C-8 -8 -6 -18 0 -18 C6 -18 8 -8 0 -4',
    'M-10 8 Q-4 -10 8 -8 L13 -6 M8 -8 Q4 6 -10 8',
    'M-12 -6 L12 -6 M-12 6 L12 6',
    'M0 -14 L0 14 Q8 6 4 0',
  ]
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
      <g fill="none" stroke={C.champagne} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {id === 'amulet' && (
          <>
            {rays(200, 145, 90, 150)}
            <path {...d(0)} d="M70 95 Q200 55 330 92" />
            <path {...d(0.3)} d="M80 145 Q200 85 320 145" />
            <path {...d(0.5)} d="M80 145 Q200 195 320 145" />
            <circle {...d(0.9)} cx="200" cy="143" r="26" />
            <path {...d(1.2)} d="M175 182 L165 252" />
            <path {...d(1.4)} d="M235 182 Q270 232 300 240 Q330 246 324 220" />
          </>
        )}
        {id === 'vessel' && (
          <>
            <path {...d(0)} d="M50 262 L350 262" />
            <ellipse className="echo-wheel" cx="200" cy="252" rx="92" ry="12" strokeDasharray="10 8" />
            <path {...d(0.3)} d="M160 250 Q128 200 150 150 Q165 115 182 104 L182 80 L218 80 L218 104 Q235 115 250 150 Q272 200 240 250 Z" />
            <path {...d(1.1)} d="M150 160 L250 160 M146 190 L254 190 M155 222 L245 222" />
            <path {...d(1.4)} d="M172 175 Q180 165 188 175 Q196 165 204 175 Q212 165 220 175 Q228 165 236 175" />
            <g className="echo-drill">
              <path d="M200 20 L200 72 M150 34 L250 34" />
            </g>
          </>
        )}
        {id === 'scarab' && (
          <>
            <path {...d(0)} d="M30 232 L370 232" />
            <g className="echo-rise">
              {rays(200, 110, 52, 96, 20)}
              <circle cx="200" cy="110" r="40" fill="rgba(224,189,134,0.12)" />
              <ellipse cx="200" cy="190" rx="22" ry="28" />
              <path d="M186 164 Q200 150 214 164 M200 168 L200 216 M178 180 L158 168 M178 196 L156 200 M180 210 L162 226 M222 180 L242 168 M222 196 L244 200 M220 210 L238 226 M188 162 L176 148 M212 162 L224 148" />
            </g>
          </>
        )}
        {id === 'statuette' && (
          <>
            <g opacity="0.3" strokeWidth="1">
              {Array.from({ length: 8 }).map((_, i) => (
                <path key={`v${i}`} {...d(i * 0.05)} d={`M${130 + i * 20} 30 L${130 + i * 20} 280`} />
              ))}
              {Array.from({ length: 13 }).map((_, i) => (
                <path key={`h${i}`} {...d(0.2 + i * 0.04)} d={`M130 ${30 + i * 20} L270 ${30 + i * 20}`} />
              ))}
            </g>
            <circle {...d(0.9)} cx="200" cy="62" r="15" />
            <path {...d(1.1)} d="M168 90 L232 90 M178 90 L188 172 L212 172 L222 90" />
            <path {...d(1.3)} d="M168 90 L166 164 M232 90 L234 164" />
            <path {...d(1.5)} d="M192 172 L186 266 L170 268 M208 172 L232 266 L248 268" />
            <path {...d(1.8)} d="M154 274 L256 274" />
          </>
        )}
        {id === 'papyrus' && (
          <>
            <path {...d(0)} d="M64 40 L336 44 L332 262 L68 258 Z" />
            {[300, 254, 208, 162, 116].map((cx, ci) =>
              [80, 124, 168, 212].map((cy, ri) => (
                <path
                  key={`${ci}-${ri}`}
                  {...d(0.4 + (ci * 4 + ri) * 0.11)}
                  transform={`translate(${cx} ${cy})`}
                  d={glyphs[(ci * 3 + ri) % glyphs.length]}
                  stroke={ri === 0 ? '#d4735a' : C.champagne}
                />
              )),
            )}
          </>
        )}
        {id === 'guardian' && (
          <>
            {rays(200, 140, 60, 140, 24)}
            <path {...d(0)} d="M200 150 Q130 92 28 112 Q100 138 200 172" />
            <path {...d(0)} d="M200 150 Q270 92 372 112 Q300 138 200 172" />
            <path {...d(0.6)} d="M60 118 L90 150 M100 112 L120 150 M140 112 L152 156" />
            <path {...d(0.6)} d="M340 118 L310 150 M300 112 L280 150 M260 112 L248 156" />
            <circle {...d(0.9)} cx="200" cy="140" r="30" fill="rgba(22,166,160,0.15)" />
            <path {...d(1.4)} d="M200 180 L200 262 M180 262 L220 262" />
          </>
        )}
      </g>
    </svg>
  )
}

function ArtifactViewer({ item }) {
  return (
    <div className="relative flex h-full min-h-[220px] w-full items-center justify-center overflow-hidden md:min-h-[440px]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(197,160,106,0.28),rgba(16,20,18,0)_62%)]" />
      <div className="absolute inset-0 opacity-25">
        <EchoScene id={item.id} />
      </div>
      <div className="kemet-stage relative w-[78%] max-w-[380px]">
        <div className="kemet-sway relative">
          <img src={item.img || '/placeholder.svg'} alt={item.ar} className="relative w-full mix-blend-screen" draggable="false" />
          <div className="kemet-glint pointer-events-none absolute inset-0 mix-blend-screen" />
        </div>
        <div className="mx-auto mt-2 h-3 w-2/3 rounded-[50%] bg-[#C5A06A]/25 blur-md" />
      </div>
    </div>
  )
}

function InfoPanel({ item, onConfirm, onClose, confirmLabel, final = false, t, isAr = true }) {
  const name = t ? t(`artifacts.${item.id}.name`) : item.ar
  const category = t ? t(`artifacts.${item.id}.category`) : item.categoryAr
  const period = t ? t(`artifacts.${item.id}.period`) : item.period
  const material = t ? t(`artifacts.${item.id}.material`) : item.material
  const desc = t ? t(`artifacts.${item.id}.desc`) : item.desc
  const fact = t ? t(`artifacts.${item.id}.fact`) : item.fact
  const resolvedConfirmLabel = confirmLabel || (t ? (final ? t('completeAdventure') : t('addToCollection')) : (final ? 'إتمام المغامرة' : 'أضف إلى مجموعتي'))

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#050707]/80 p-3 md:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="artifact-title"
        className="kemet-panel-in grid max-h-full w-full max-w-4xl overflow-hidden rounded-2xl border border-[#C5A06A]/30 bg-[#101412]/95 shadow-[0_30px_80px_rgba(0,0,0,0.6)] md:grid-cols-2"
      >
        <div className="relative border-b border-[#C5A06A]/15 bg-[#050707] md:border-b-0 md:border-l">
          <ArtifactViewer item={item} />
        </div>
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto p-5 md:p-7" dir={isAr ? 'rtl' : 'ltr'}>
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full border border-[#16A6A0]/40 bg-[#16A6A0]/10 px-3 py-1 text-xs text-[#7fd6d1]">{category}</span>
            {onClose && (
              <button
                onClick={onClose}
                className="rounded-full p-1.5 text-[#AAA9A3] transition hover:bg-[#E8E2D8]/10 hover:text-[#E8E2D8]"
                aria-label={t ? t('closeAndContinue') : 'إغلاق ومتابعة اللعب'}
              >
                <X className="size-5" />
              </button>
            )}
          </div>
          <div>
            <h2 id="artifact-title" className="text-balance text-2xl font-bold text-[#E0BD86] md:text-3xl">
              {name}
            </h2>
            <p className="f-cinzel mt-1 text-sm tracking-wider text-[#AAA9A3]" dir="ltr" style={{ textAlign: isAr ? 'right' : 'left' }}>
              {item.en}
            </p>
          </div>
          <dl className="grid gap-2 text-sm">
            <div className="flex gap-2">
              <dt className="shrink-0 text-[#C5A06A]">{t ? t('period') : 'الفترة:'}</dt>
              <dd className="text-[#E8E2D8]/85">{period}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 text-[#C5A06A]">{t ? t('material') : 'المادة:'}</dt>
              <dd className="text-[#E8E2D8]/85">{material}</dd>
            </div>
          </dl>
          <p className="text-pretty leading-relaxed text-[#E8E2D8]">{desc}</p>
          <div className="rounded-xl border border-[#C5A06A]/25 bg-[#C5A06A]/[0.07] p-3.5">
            <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-[#E0BD86]">
              <Sparkles className="size-4" aria-hidden="true" /> {t ? t('didYouKnow') : 'هل تعلم؟'}
            </p>
            <p className="text-pretty text-sm leading-relaxed text-[#E8E2D8]/85">{fact}</p>
          </div>
          <p className="text-xs text-[#AAA9A3]/80">
            {final
              ? (t ? t('finalTreasureNote') : 'كنز رمزي من ابتكار اللعبة.')
              : (t ? t('artifactNote') : 'قطعة توضيحية مستوحاة من الفن المصري القديم، وليست قطعة متحفية بعينها.')}
          </p>
          <div className="mt-auto flex flex-wrap gap-3 pt-1">
            <button
              onClick={onConfirm}
              autoFocus
              className="flex-1 rounded-xl bg-[#C5A06A] px-5 py-3 font-bold text-[#050707] shadow-[0_0_30px_rgba(197,160,106,0.35)] transition hover:bg-[#E0BD86] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0BD86]"
            >
              {resolvedConfirmLabel}
            </button>
            {onClose && (
              <button onClick={onClose} className="rounded-xl border border-[#E8E2D8]/20 px-5 py-3 text-[#E8E2D8] transition hover:bg-[#E8E2D8]/10">
                {t ? t('later') : 'لاحقًا'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function EchoOverlay({ item, onSkip, t, isAr = true }) {
  const echoText = t ? t(`artifacts.${item.id}.echo`) : item.echo
  return (
    <div className="kemet-fade-in absolute inset-0 z-40 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_50%,rgba(16,20,18,0.85),rgba(5,7,7,0.97))] p-4" dir={isAr ? 'rtl' : 'ltr'}>
      <p className="f-cinzel mb-1 text-xs tracking-[0.35em] text-[#16A6A0]">{t ? t('echoesOfHistoryEn') : 'ECHOES OF HISTORY'}</p>
      <p className="mb-3 text-xl font-bold text-[#E0BD86] md:text-2xl">{t ? t('echoesOfHistory') : 'صدى التاريخ'}</p>
      <div className="relative aspect-[4/3] w-full max-w-xl">
        <div className="absolute inset-0 drop-shadow-[0_0_18px_rgba(224,189,134,0.45)]">
          <EchoScene id={item.id} />
        </div>
        <img src={item.img || '/placeholder.svg'} alt="" className="kemet-echo-artifact absolute inset-x-[30%] bottom-[2%] w-[40%] mix-blend-screen" />
      </div>
      <p className="kemet-echo-caption mt-3 text-center text-[#E8E2D8]/85">{echoText}</p>
      <button onClick={onSkip} className="mt-5 rounded-full border border-[#E8E2D8]/15 px-4 py-1.5 text-xs text-[#AAA9A3] transition hover:text-[#E8E2D8]">
        {t ? t('skip') : 'تخطٍّ'}
      </button>
    </div>
  )
}

function MiniIcon({ a, has, size = 'size-7' }) {
  return (
    <span
      className={`relative inline-flex ${size} items-center justify-center overflow-hidden rounded-full border ${
        has ? 'border-[#C5A06A] bg-[#050707] shadow-[0_0_10px_rgba(197,160,106,0.45)]' : 'border-[#705337]/60 bg-[#050707]'
      }`}
    >
      <img
        src={a.img || '/placeholder.svg'}
        alt=""
        className={`h-full w-full scale-[1.7] object-cover mix-blend-screen ${has ? '' : 'opacity-20 grayscale'}`}
      />
    </span>
  )
}

function HoldButton({ label, onChange, className, children }) {
  return (
    <button
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault()
        ensureAudio()
        e.currentTarget.setPointerCapture?.(e.pointerId)
        onChange(true)
      }}
      onPointerUp={() => onChange(false)}
      onPointerCancel={() => onChange(false)}
      onLostPointerCapture={() => onChange(false)}
      onContextMenu={(e) => e.preventDefault()}
      className={`flex select-none items-center justify-center rounded-full border border-[#C5A06A]/40 bg-[#101412]/70 text-[#E0BD86] backdrop-blur-sm active:bg-[#C5A06A]/30 ${className}`}
      style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
    >
      {children}
    </button>
  )
}

/* ============================================================
   PAGE
   ============================================================ */
export default function KemetGamePage() {
  const locale = useLocale()
  const isAr = locale === 'ar'
  const pathname = usePathname()
  const nextLocale = locale === 'en' ? 'ar' : 'en'
  const t = useTranslations('KemetGame')

  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const gameRef = useRef(null)
  const imagesRef = useRef({})
  const inputRef = useRef({ left: false, right: false, jump: false, run: false, jumpPressed: false, interactPressed: false })
  const screenRef = useRef('loading')
  const hooksRef = useRef({})

  const [screen, setScreenState] = useState('loading')
  const setScreen = useCallback((s) => {
    screenRef.current = s
    setScreenState(s)
  }, [])
  const [ready, setReady] = useState(false)
  const [loadProgress, setLoadProgress] = useState(0)
  const [collected, setCollected] = useState([])
  const [muted, setMuted] = useState(false)
  const [discovery, setDiscovery] = useState(null)
  const [prompt, setPrompt] = useState(null)
  const [nearInteract, setNearInteract] = useState(false)
  const [zoneBanner, setZoneBanner] = useState(null)
  const [toast, setToast] = useState(null)
  const [gateMissing, setGateMissing] = useState(null)
  const [showCollection, setShowCollection] = useState(false)
  const [savedInfo, setSavedInfo] = useState(null)
  const [isTouch, setIsTouch] = useState(false)
  const [stats, setStats] = useState({ time: 0, deaths: 0 })
  const [confirmRestart, setConfirmRestart] = useState(false)

  useEffect(() => {
    const touch = window.matchMedia('(pointer: coarse)').matches
    setIsTouch(touch)
    const m = localStorage.getItem(MUTE_KEY) === '1'
    audio.muted = m
    setMuted(m)
    setSavedInfo(readSave())
    let cancelled = false
    const srcs = [['far', '/kemet/bg-far.png'], ['dark', '/kemet/bg-dark.png'], ['guardian', GUARDIAN.img], ...ARTIFACTS.map((a) => [a.id, a.img])]
    let done = 0
    Promise.all(
      srcs.map(
        ([k, src]) =>
          new Promise((res) => {
            const im = new Image()
            const fin = (v) => {
              done++
              if (!cancelled) setLoadProgress(done / srcs.length)
              res([k, v])
            }
            im.onload = () => fin(im)
            im.onerror = () => fin(null)
            im.src = src
          }),
      ),
    ).then((list) => {
      if (cancelled) return
      imagesRef.current = Object.fromEntries(list)
      const g = createGame(null)
      g.isTouch = touch
      gameRef.current = g
      setReady(true)
      setScreen('title')
    })
    return () => {
      cancelled = true
    }
  }, [setScreen])

  useEffect(() => {
    if (!ready) return
    const canvas = canvasRef.current
    if (!canvas || !containerRef.current) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const assets = buildAssets()
    let raf
    let last = performance.now()
    let acc = 0
    const dims = { W: 960, H: 540, dpr: 1 }
    const resize = () => {
      if (!containerRef.current || !canvasRef.current) return
      const r = containerRef.current.getBoundingClientRect()
      dims.dpr = Math.min(window.devicePixelRatio || 1, 2)
      dims.W = Math.max(1, r.width)
      dims.H = Math.max(1, r.height)
      canvasRef.current.width = Math.round(dims.W * dims.dpr)
      canvasRef.current.height = Math.round(dims.H * dims.dpr)
    }
    const ro = new ResizeObserver(resize)
    if (containerRef.current) {
      ro.observe(containerRef.current)
    }
    resize()
    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      if (!containerRef.current || !canvasRef.current) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const g = gameRef.current
      if (!g) return
      const scale = Math.min(dims.H / VIEW_H, dims.W / 560)
      const vw = dims.W / scale
      const vh = dims.H / scale
      g.vw = vw
      if (screenRef.current === 'play') {
        acc += dt
        let n = 0
        while (acc >= STEP && n < 8) {
          update(g, inputRef.current, STEP, hooksRef.current)
          acc -= STEP
          n++
        }
        if (n >= 8) acc = 0
      } else acc = 0
      updateVisuals(g, dt, vw, vh)
      render(ctx, g, imagesRef.current, assets, vw, vh, scale * dims.dpr)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [ready])

  useEffect(() => {
    const isJump = (k) => k === 'Space' || k === 'KeyW' || k === 'ArrowUp'
    const down = (e) => {
      const k = e.code
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(k) && screenRef.current === 'play') e.preventDefault()
      const inp = inputRef.current
      if (k === 'ArrowLeft' || k === 'KeyA') inp.left = true
      if (k === 'ArrowRight' || k === 'KeyD') inp.right = true
      if (isJump(k)) {
        if (!inp.jump) inp.jumpPressed = true
        inp.jump = true
      }
      if (k === 'ShiftLeft' || k === 'ShiftRight') inp.run = true
      if (k === 'KeyE' && !e.repeat) inp.interactPressed = true
      if (k === 'Escape') hooksRef.current.onEscape?.()
      ensureAudio()
    }
    const up = (e) => {
      const k = e.code
      const inp = inputRef.current
      if (k === 'ArrowLeft' || k === 'KeyA') inp.left = false
      if (k === 'ArrowRight' || k === 'KeyD') inp.right = false
      if (isJump(k)) inp.jump = false
      if (k === 'ShiftLeft' || k === 'ShiftRight') inp.run = false
    }
    const reset = () => {
      const inp = inputRef.current
      inp.left = inp.right = inp.jump = inp.run = false
    }
    const vis = () => {
      if (document.hidden) {
        reset()
        if (screenRef.current === 'play') hooksRef.current.onPause?.()
      }
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', reset)
    document.addEventListener('visibilitychange', vis)
    const unload = () => gameRef.current && screenRef.current !== 'title' && screenRef.current !== 'loading' && writeSave(gameRef.current)
    window.addEventListener('beforeunload', unload)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', reset)
      document.removeEventListener('visibilitychange', vis)
      window.removeEventListener('beforeunload', unload)
    }
  }, [])

  const pause = useCallback(() => {
    if (screenRef.current !== 'play') return
    const g = gameRef.current
    if (g) writeSave(g)
    setConfirmRestart(false)
    setScreen('paused')
  }, [setScreen])

  const resume = useCallback(() => {
    setShowCollection(false)
    setConfirmRestart(false)
    setScreen('play')
  }, [setScreen])

  const closeDiscovery = useCallback(() => {
    const g = gameRef.current
    if (!g || !discovery) return
    g.cooldown[discovery.id] = true
    g.mode = 'play'
    g.discover = null
    setDiscovery(null)
    setScreen('play')
  }, [discovery, setScreen])

  const confirmCollect = useCallback(() => {
    const g = gameRef.current
    if (!g || !discovery) return
    const a = ARTIFACTS.find((x) => x.id === discovery.id)
    g.collected.add(a.id)
    g.mode = 'play'
    g.discover = null
    g.player.collectT = 1
    burst(g, g.player.x + g.player.w / 2, g.player.y - 6, 34, { speed: 150, color: '224,189,134', glow: true, life: 1.1 })
    writeSave(g)
    sfx.collect()
    setCollected(ARTIFACTS.filter((x) => g.collected.has(x.id)).map((x) => x.id))
    setToast({ key: 'artifactAdded', id: a.id, k: Date.now() })
    setDiscovery(null)
    setScreen('play')
  }, [discovery, setScreen])

  useEffect(() => {
    hooksRef.current = {
      onDiscover: (id) => {
        sfx.discover()
        setPrompt(null)
        setDiscovery({ id, phase: 'echo' })
        setScreen('discover')
      },
      onPrompt: (p) => setPrompt(p),
      onNear: (b) => setNearInteract(b),
      onZone: (z) => setZoneBanner({ ...z, k: Date.now() }),
      onToast: (payload) => setToast(typeof payload === 'string' ? { text: payload, k: Date.now() } : { ...payload, k: Date.now() }),
      onGate: () => {
        const g = gameRef.current
        if (g.collected.size < ARTIFACTS.length) {
          sfx.locked()
          setGateMissing({ ids: ARTIFACTS.filter((a) => !g.collected.has(a.id)).map((a) => a.id), k: Date.now() })
        } else {
          g.mode = 'gate'
          g.gate = { t: 0, lit: 0, rumble: false, sent: false }
          setGateMissing(null)
          setPrompt(null)
          setNearInteract(false)
        }
      },
      onTreasure: () => {
        const g = gameRef.current
        g.mode = 'treasure'
        sfx.discover()
        setScreen('treasure')
      },
      onPause: pause,
      onEscape: () => {
        const s = screenRef.current
        if (s === 'play') pause()
        else if (s === 'paused') resume()
        else if (s === 'discover') closeDiscovery()
      },
    }
  })

  useEffect(() => {
    if (discovery?.phase !== 'echo') return
    const t = setTimeout(() => setDiscovery((d) => (d && d.phase === 'echo' ? { ...d, phase: 'info' } : d)), 3400)
    return () => clearTimeout(t)
  }, [discovery])

  useEffect(() => {
    if (!zoneBanner) return
    const t = setTimeout(() => setZoneBanner(null), 3200)
    return () => clearTimeout(t)
  }, [zoneBanner])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (!gateMissing) return
    const t = setTimeout(() => setGateMissing(null), 5500)
    return () => clearTimeout(t)
  }, [gateMissing])

  const startGame = useCallback(
    (save) => {
      ensureAudio()
      if (!save) clearSave()
      const g = createGame(save)
      g.isTouch = isTouch
      gameRef.current = g
      setCollected(ARTIFACTS.filter((x) => g.collected.has(x.id)).map((x) => x.id))
      setDiscovery(null)
      setGateMissing(null)
      setShowCollection(false)
      setConfirmRestart(false)
      setPrompt(null)
      setNearInteract(false)
      if (!save) writeSave(g)
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur()
      setScreen('play')
    },
    [isTouch, setScreen],
  )

  const finishGame = useCallback(() => {
    const g = gameRef.current
    g.completed = true
    g.mode = 'end'
    writeSave(g)
    setStats({ time: g.elapsed, deaths: g.deaths })
    setSavedInfo(readSave())
    sfx.collect()
    setScreen('complete')
  }, [setScreen])

  const toggleMute = useCallback(() => {
    ensureAudio()
    const m = !audio.muted
    audio.muted = m
    setMuted(m)
    try {
      localStorage.setItem(MUTE_KEY, m ? '1' : '0')
    } catch {}
  }, [])

  const openCollection = useCallback(() => {
    if (screenRef.current === 'play') pause()
    setShowCollection(true)
  }, [pause])

  const setInput = (key) => (v) => {
    const inp = inputRef.current
    if (key === 'jump') {
      if (v && !inp.jump) inp.jumpPressed = true
      inp.jump = v
    } else inp[key] = v
  }

  const discoveryItem = discovery ? ARTIFACTS.find((a) => a.id === discovery.id) : null
  const count = collected.length
  const inGame = screen !== 'loading' && screen !== 'title'

  return (
    <main
      dir={isAr ? 'rtl' : 'ltr'}
      lang={locale}
      className={`${cinzel.variable} ${cairo.variable} fixed inset-0 flex select-none flex-col overflow-hidden bg-[#050707] text-[#E8E2D8]`}
      style={{ fontFamily: isAr ? 'var(--font-cairo), system-ui, sans-serif' : 'system-ui, sans-serif' }}
    >
      <style>{`
        .f-cinzel { font-family: var(--font-cinzel), serif; }
        .echo-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: kemetDraw 1.5s ease forwards; }
        @keyframes kemetDraw { to { stroke-dashoffset: 0; } }
        .echo-rays { animation: kemetSpin 14s linear infinite, kemetFade 1s ease .6s both; }
        @keyframes kemetSpin { to { transform: rotate(360deg); } }
        @keyframes kemetFade { from { opacity: 0; } }
        .echo-rise { animation: kemetRise 2.6s cubic-bezier(.2,.7,.2,1) forwards; }
        @keyframes kemetRise { from { transform: translateY(110px); opacity: 0; } 30% { opacity: 1; } to { transform: translateY(0); opacity: 1; } }
        .echo-wheel { animation: kemetDash 1.2s linear infinite; }
        @keyframes kemetDash { to { stroke-dashoffset: -36; } }
        .echo-drill { animation: kemetDrill .6s ease-in-out infinite alternate; }
        @keyframes kemetDrill { from { transform: translateX(-26px); } to { transform: translateX(26px); } }
        .kemet-echo-artifact { opacity: 0; animation: kemetArtIn 1.2s ease 1.9s forwards; }
        @keyframes kemetArtIn { from { opacity: 0; transform: translateY(14px) scale(.9); } to { opacity: 1; transform: none; } }
        .kemet-echo-caption { opacity: 0; animation: kemetFadeIn .8s ease 1.2s forwards; }
        @keyframes kemetFadeIn { to { opacity: 1; } }
        .kemet-fade-in { animation: kemetFadeIn2 .5s ease both; }
        @keyframes kemetFadeIn2 { from { opacity: 0; } }
        .kemet-panel-in { animation: kemetPanel .55s cubic-bezier(.2,.8,.2,1) both; }
        @keyframes kemetPanel { from { opacity: 0; transform: translateY(18px) scale(.97); } }
        .kemet-stage { perspective: 900px; }
        .kemet-sway { transform-style: preserve-3d; animation: kemetSway 6s ease-in-out infinite; }
        @keyframes kemetSway { 0%,100% { transform: rotateY(-26deg) translateY(0); } 50% { transform: rotateY(26deg) translateY(-10px); } }
        .kemet-glint { background: linear-gradient(105deg, transparent 35%, rgba(255,240,210,.35) 50%, transparent 65%); background-size: 250% 100%; animation: kemetGlint 4s ease-in-out infinite; }
        @keyframes kemetGlint { 0% { background-position: 120% 0; } 60%,100% { background-position: -120% 0; } }
        .kemet-banner { animation: kemetBanner 3.2s ease both; }
        @keyframes kemetBanner { 0% { opacity: 0; transform: translateY(-8px); } 12%,80% { opacity: 1; transform: none; } 100% { opacity: 0; } }
        .kemet-pop { animation: kemetPop .4s cubic-bezier(.2,.9,.3,1.3) both; }
        @keyframes kemetPop { from { opacity: 0; transform: translateY(-6px) scale(.95); } }
        .kemet-rays-bg { background: repeating-conic-gradient(from 0deg, rgba(224,189,134,.10) 0deg 6deg, transparent 6deg 18deg); animation: kemetSpin 40s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .kemet-sway, .echo-rays, .kemet-glint, .kemet-rays-bg, .echo-drill, .echo-wheel { animation: none; }
        }
      `}</style>
      <div className='w-full h-15'/>

      <header
        className="relative z-30 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[#C5A06A]/15 bg-[#050707]/95 px-3 md:h-14 md:px-5"
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <button
          onClick={inGame ? openCollection : undefined}
          disabled={!inGame}
          className="flex items-center gap-2 rounded-full border border-[#C5A06A]/20 bg-[#101412] px-2.5 py-1 transition enabled:hover:border-[#C5A06A]/50 md:gap-3 md:px-3"
          aria-label={t('myCollectionAria', { count, total: 5 })}
        >
          <span className="text-xs font-semibold tabular-nums text-[#E0BD86] md:text-sm" dir="ltr">
            {count}/5
          </span>
          <span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-[#705337]/40 sm:block md:w-20" aria-hidden="true">
            <span
              className="block h-full rounded-full bg-gradient-to-l from-[#E0BD86] to-[#16A6A0] transition-all duration-700"
              style={{ width: `${(count / 5) * 100}%` }}
            />
          </span>
          <span className="flex gap-1" aria-hidden="true">
            {ARTIFACTS.map((a) => (
              <MiniIcon key={a.id} a={a} has={collected.includes(a.id)} size="size-5 md:size-6" />
            ))}
          </span>
        </button>

        <div className="flex items-center gap-2">
          <KemetMark className="size-5 text-[#C5A06A] md:size-6" />
          <span className="text-sm font-bold tracking-wide text-[#E0BD86] md:text-base">
            {t('name')}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href={pathname}
            locale={nextLocale}
            replace
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C5A06A]/30 bg-[#101412] px-2.5 py-1 text-xs text-[#E8E2D8] transition hover:border-[#C5A06A] hover:text-[#E0BD86]"
            aria-label={t('switchLangAria')}
          >
            <Globe className="size-3.5 text-[#C5A06A]" aria-hidden="true" />
            <span className="font-semibold">{nextLocale.toUpperCase()}</span>
          </Link>
          <button
            onClick={toggleMute}
            className="rounded-full p-2 text-[#E0BD86] transition hover:bg-[#C5A06A]/15"
            aria-label={muted ? t('unmute') : t('mute')}
          >
            {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
          </button>
          <button
            onClick={() => (screen === 'paused' ? resume() : pause())}
            disabled={screen !== 'play' && screen !== 'paused'}
            className="rounded-full p-2 text-[#E0BD86] transition hover:bg-[#C5A06A]/15 disabled:opacity-40"
            aria-label={screen === 'paused' ? t('resume') : t('pause')}
          >
            {screen === 'paused' ? <Play className="size-5" /> : <Pause className="size-5" />}
          </button>
        </div>
      </header>

      <div ref={containerRef} className="relative min-h-0 flex-1">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-label={t('canvasAria')} role="img" />

        {screen === 'loading' && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-[#050707]" role="status">
            <KemetMark className="size-12 animate-pulse text-[#C5A06A]" />
            <p className="f-cinzel tracking-[0.4em] text-[#E0BD86]">{t('loadingTitle')}</p>
            <div className="h-1 w-56 overflow-hidden rounded-full bg-[#705337]/40">
              <div className="h-full bg-[#C5A06A] transition-all duration-300" style={{ width: `${Math.round(loadProgress * 100)}%` }} />
            </div>
            <p className="text-sm text-[#AAA9A3]">{t('loadingText', { percent: Math.round(loadProgress * 100) })}</p>
          </div>
        )}

        {screen === 'title' && (
          <div className="kemet-fade-in absolute inset-0 z-40 flex items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(5,7,7,0.35),rgba(5,7,7,0.92))] p-4" dir={isAr ? 'rtl' : 'ltr'}>
            <div className="flex max-w-lg flex-col items-center text-center">
              <KemetMark className="mb-3 size-10 text-[#C5A06A]" />
              <h1 className="f-cinzel text-balance text-3xl font-bold tracking-[0.18em] text-[#E0BD86] md:text-5xl" dir="ltr">
                {t('nameEn')}
              </h1>
              <p className="f-cinzel mt-1 text-xs tracking-[0.35em] text-[#AAA9A3] md:text-sm" dir="ltr">
                {t('subtitleEn')}
              </p>
              <p className="mt-3 text-xl font-bold text-[#E8E2D8] md:text-2xl">{t('fullTitle')}</p>
              <p className="mt-2 text-pretty text-sm leading-relaxed text-[#E8E2D8]/75">
                {t('titleDesc')}
              </p>
              <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
                {savedInfo && !savedInfo.completed ? (
                  <>
                    <button
                      onClick={() => startGame(savedInfo)}
                      className="rounded-xl bg-[#C5A06A] px-6 py-3 font-bold text-[#050707] shadow-[0_0_30px_rgba(197,160,106,0.35)] transition hover:bg-[#E0BD86]"
                    >
                      {t('continueJourney', { count: savedInfo.collected.length, total: 5 })}
                    </button>
                    <button onClick={() => startGame(null)} className="rounded-xl border border-[#E8E2D8]/20 px-6 py-3 text-[#E8E2D8] transition hover:bg-[#E8E2D8]/10">
                      {t('newGame')}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => startGame(null)}
                    className="rounded-xl bg-[#C5A06A] px-8 py-3 font-bold text-[#050707] shadow-[0_0_30px_rgba(197,160,106,0.35)] transition hover:bg-[#E0BD86]"
                  >
                    {savedInfo?.completed ? t('playAgain') : t('startAdventure')}
                  </button>
                )}
              </div>
              {savedInfo?.completed && (
                <p className="mt-3 text-xs text-[#16A6A0]">{t('completedBefore', { time: fmtTime(savedInfo.elapsed || 0) })}</p>
              )}
              <p className="mt-6 text-xs text-[#AAA9A3]">
                {isTouch ? t('controlsTouch') : t('controlsKeyboard')}
              </p>
            </div>
          </div>
        )}

        {zoneBanner && inGame && screen === 'play' && (
          <div key={zoneBanner.k} className="kemet-banner pointer-events-none absolute inset-x-0 top-4 z-20 flex flex-col items-center text-center">
            <p className="f-cinzel text-[10px] tracking-[0.4em] text-[#16A6A0]">ZONE {zoneBanner.n}</p>
            <p className="text-xl font-bold text-[#E0BD86] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] md:text-2xl">{t(`zones.${zoneBanner.key || zoneBanner.n}`)}</p>
            <p className="f-cinzel text-[11px] tracking-[0.25em] text-[#E8E2D8]/70">{zoneBanner.en}</p>
            <p className="mt-1 text-[10px] text-[#AAA9A3]">{t('lostTempleSub')}</p>
          </div>
        )}

        {toast && inGame && (
          <div key={toast.k} className="kemet-pop pointer-events-none absolute inset-x-0 top-24 z-30 flex justify-center px-4" role="status">
            <div className="flex items-center gap-2 rounded-full border border-[#C5A06A]/40 bg-[#101412]/90 px-4 py-2 text-sm text-[#E8E2D8] shadow-lg" dir={isAr ? 'rtl' : 'ltr'}>
              {toast.id ? <MiniIcon a={ARTIFACTS.find((a) => a.id === toast.id)} has size="size-6" /> : <Sparkles className="size-4 text-[#16A6A0]" />}
              {toast.key
                ? t(toast.key, { name: toast.id ? t(`artifacts.${toast.id}.name`) : (toast.name || '') })
                : toast.text}
            </div>
          </div>
        )}

        {gateMissing && screen === 'play' && (
          <div key={gateMissing.k} className="kemet-pop absolute inset-x-0 top-6 z-30 flex justify-center px-4">
            <div className="w-full max-w-md rounded-2xl border border-[#C5A06A]/35 bg-[#101412]/95 p-4 shadow-2xl" dir={isAr ? 'rtl' : 'ltr'} role="alert">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Lock className="size-4 text-[#C5A06A]" aria-hidden="true" />
                  <p className="font-bold text-[#E0BD86]">{t('gateSilent')}</p>
                </div>
                <button onClick={() => setGateMissing(null)} aria-label={t('close')} className="text-[#AAA9A3] hover:text-[#E8E2D8]">
                  <X className="size-4" />
                </button>
              </div>
              <p className="mt-1 text-sm text-[#E8E2D8]/80">{t('gateNeedsAll')}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {gateMissing.ids.map((id) => {
                  const a = ARTIFACTS.find((x) => x.id === id)
                  return (
                    <li key={id} className="flex items-center gap-1.5 rounded-full border border-[#705337]/60 bg-[#050707] py-1 pl-3 pr-1 text-xs">
                      <MiniIcon a={a} has={false} size="size-5" />
                      {t(`artifacts.${a.id}.name`)}
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        )}

        {prompt && screen === 'play' && (
          <div className="pointer-events-none absolute inset-x-0 bottom-28 z-20 flex justify-center px-4 md:bottom-8">
            <p
              key={prompt}
              className="kemet-pop rounded-full border border-[#C5A06A]/30 bg-[#050707]/75 px-4 py-2 text-center text-sm text-[#E8E2D8] backdrop-blur-sm"
              dir={isAr ? 'rtl' : 'ltr'}
            >
              {t(`prompts.${prompt}`)}
            </p>
          </div>
        )}

        {isTouch && screen === 'play' && (
          <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between p-4" dir="ltr">
            <div className="flex gap-3">
              <HoldButton label={t('touchLeft')} onChange={setInput('left')} className="size-16">
                <ChevronLeft className="size-8" />
              </HoldButton>
              <HoldButton label={t('touchRight')} onChange={setInput('right')} className="size-16">
                <ChevronRight className="size-8" />
              </HoldButton>
            </div>
            <div className="flex items-end gap-3">
              {nearInteract && (
                <button
                  aria-label={t('touchInteract')}
                  onPointerDown={(e) => {
                    e.preventDefault()
                    ensureAudio()
                    inputRef.current.interactPressed = true
                  }}
                  className="kemet-pop flex size-14 items-center justify-center rounded-full border border-[#16A6A0]/60 bg-[#16A6A0]/20 text-[#7fd6d1] backdrop-blur-sm"
                  style={{ touchAction: 'none' }}
                >
                  <Hand className="size-6" />
                </button>
              )}
              <HoldButton label={t('touchJump')} onChange={setInput('jump')} className="size-20 border-[#C5A06A]/60 bg-[#C5A06A]/15">
                <ChevronsUp className="size-9" />
              </HoldButton>
            </div>
          </div>
        )}

        {screen === 'discover' && discoveryItem && discovery.phase === 'echo' && (
          <EchoOverlay item={discoveryItem} onSkip={() => setDiscovery((d) => ({ ...d, phase: 'info' }))} t={t} isAr={isAr} />
        )}
        {screen === 'discover' && discoveryItem && discovery.phase === 'info' && (
          <InfoPanel item={discoveryItem} onConfirm={confirmCollect} onClose={closeDiscovery} t={t} isAr={isAr} />
        )}

        {screen === 'treasure' && (
          <div className="absolute inset-0 z-40">
            <div className="kemet-fade-in absolute inset-0 overflow-hidden bg-[#050707]">
              <div className="kemet-rays-bg absolute left-1/2 top-1/2 size-[180vmax] -translate-x-1/2 -translate-y-1/2" />
            </div>
            <InfoPanel item={GUARDIAN} onConfirm={finishGame} confirmLabel={t('completeAdventure')} final t={t} isAr={isAr} />
          </div>
        )}

        {screen === 'paused' && !showCollection && (
          <div className="kemet-fade-in absolute inset-0 z-40 flex items-center justify-center bg-[#050707]/75 p-4" dir={isAr ? 'rtl' : 'ltr'}>
            <div role="dialog" aria-modal="true" aria-label={t('pausedTitle')} className="kemet-panel-in w-full max-w-xs rounded-2xl border border-[#C5A06A]/30 bg-[#101412]/95 p-5 text-center shadow-2xl">
              <p className="f-cinzel text-xs tracking-[0.35em] text-[#AAA9A3]">PAUSED</p>
              <p className="mb-4 text-xl font-bold text-[#E0BD86]">{t('pausedTitle')}</p>
              <div className="flex flex-col gap-2">
                <button onClick={resume} autoFocus className="flex items-center justify-center gap-2 rounded-xl bg-[#C5A06A] py-2.5 font-bold text-[#050707] transition hover:bg-[#E0BD86]">
                  <Play className="size-4" /> {t('resume')}
                </button>
                <button onClick={() => setShowCollection(true)} className="rounded-xl border border-[#E8E2D8]/15 py-2.5 text-[#E8E2D8] transition hover:bg-[#E8E2D8]/10">
                  {t('myCollection')} ({count}/5)
                </button>
                <button onClick={toggleMute} className="flex items-center justify-center gap-2 rounded-xl border border-[#E8E2D8]/15 py-2.5 text-[#E8E2D8] transition hover:bg-[#E8E2D8]/10">
                  {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />} {muted ? t('pausedSoundMuted') : t('pausedSoundOn')}
                </button>
                {confirmRestart ? (
                  <button onClick={() => startGame(null)} className="rounded-xl border border-[#d4735a]/50 bg-[#d4735a]/10 py-2.5 text-[#f0a48f] transition hover:bg-[#d4735a]/20">
                    {t('confirmReset')}
                  </button>
                ) : (
                  <button onClick={() => setConfirmRestart(true)} className="flex items-center justify-center gap-2 rounded-xl border border-[#E8E2D8]/15 py-2.5 text-[#E8E2D8] transition hover:bg-[#E8E2D8]/10">
                    <RotateCcw className="size-4" /> {t('restartLevel')}
                  </button>
                )}
              </div>
              <p className="mt-4 text-[11px] text-[#AAA9A3]">{t('autoSavedNotice')}</p>
            </div>
          </div>
        )}

        {showCollection && (screen === 'paused' || screen === 'complete') && (
          <div className="kemet-fade-in absolute inset-0 z-50 flex items-center justify-center bg-[#050707]/85 p-3 md:p-6" dir={isAr ? 'rtl' : 'ltr'}>
            <div role="dialog" aria-modal="true" aria-label={t('collectionHeader')} className="kemet-panel-in flex max-h-full w-full max-w-3xl flex-col rounded-2xl border border-[#C5A06A]/30 bg-[#101412]/95 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#C5A06A]/15 p-4">
                <div>
                  <p className="text-lg font-bold text-[#E0BD86]">{t('collectionHeader')}</p>
                  <p className="text-xs text-[#AAA9A3]">{t('discoveriesCount', { count, total: 5 })}</p>
                </div>
                <button onClick={() => setShowCollection(false)} aria-label={t('closeCollection')} className="rounded-full p-1.5 text-[#AAA9A3] hover:bg-[#E8E2D8]/10 hover:text-[#E8E2D8]">
                  <X className="size-5" />
                </button>
              </div>
              <ul className="grid gap-3 overflow-y-auto p-4 sm:grid-cols-2">
                {ARTIFACTS.map((a, i) => {
                  const has = collected.includes(a.id)
                  return (
                    <li key={a.id} className={`flex gap-3 rounded-xl border p-3 ${has ? 'border-[#C5A06A]/30 bg-[#050707]' : 'border-[#705337]/30 bg-[#050707]/50'}`}>
                      <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#050707]">
                        {has ? (
                          <img src={a.img || '/placeholder.svg'} alt={t(`artifacts.${a.id}.name`)} className="h-full w-full scale-150 object-cover mix-blend-screen" />
                        ) : (
                          <span className="text-2xl text-[#705337]">؟</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="f-cinzel text-[10px] tracking-widest text-[#AAA9A3]">ARTIFACT 0{i + 1}</p>
                        <p className="font-bold text-[#E8E2D8]">{has ? t(`artifacts.${a.id}.name`) : t('notDiscovered')}</p>
                        <p className="mt-0.5 line-clamp-3 text-xs leading-relaxed text-[#E8E2D8]/70">
                          {has ? t(`artifacts.${a.id}.desc`) : t('notDiscoveredHint')}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        )}

        {screen === 'complete' && !showCollection && (
          <div className="kemet-fade-in absolute inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#050707]/80 p-4" dir={isAr ? 'rtl' : 'ltr'}>
            <div className="kemet-rays-bg pointer-events-none absolute left-1/2 top-1/2 size-[160vmax] -translate-x-1/2 -translate-y-1/2 opacity-60" />
            <div className="kemet-panel-in relative w-full max-w-xl rounded-2xl border border-[#C5A06A]/40 bg-[#101412]/95 p-6 text-center shadow-[0_0_80px_rgba(197,160,106,0.25)] md:p-8">
              <Trophy className="mx-auto mb-2 size-9 text-[#E0BD86]" aria-hidden="true" />
              <p className="text-2xl font-bold text-[#E8E2D8] md:text-3xl">{t('congratulations')}</p>
              <p className="mt-2 text-pretty text-sm text-[#E8E2D8]/75">{t('victoryDesc')}</p>
              <div className="mx-auto mt-5 inline-flex flex-col items-center rounded-xl border border-[#C5A06A]/40 bg-[#C5A06A]/10 px-5 py-3">
                <p className="text-[11px] text-[#AAA9A3]">{t('earnedTitleLabel')}</p>
                <p className="text-lg font-bold text-[#E0BD86]">{t('earnedTitle')}</p>
                <p className="f-cinzel text-xs tracking-[0.25em] text-[#E8E2D8]/80">GUARDIAN OF KEMET</p>
              </div>
              <ul className="mt-5 flex justify-center gap-2">
                {ARTIFACTS.map((a) => (
                  <li key={a.id} title={t(`artifacts.${a.id}.name`)}>
                    <MiniIcon a={a} has size="size-11" />
                    <span className="sr-only">{t(`artifacts.${a.id}.name`)}</span>
                  </li>
                ))}
                <li title={t('artifacts.guardian.name')}>
                  <MiniIcon a={GUARDIAN} has size="size-11" />
                  <span className="sr-only">{t('artifacts.guardian.name')}</span>
                </li>
              </ul>
              <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-[#050707] p-3">
                  <dt className="text-[11px] text-[#AAA9A3]">{t('statsDiscoveries')}</dt>
                  <dd className="text-lg font-bold tabular-nums text-[#E8E2D8]" dir="ltr">
                    6/6
                  </dd>
                </div>
                <div className="rounded-xl bg-[#050707] p-3">
                  <dt className="flex items-center justify-center gap-1 text-[11px] text-[#AAA9A3]">
                    <Clock className="size-3" aria-hidden="true" /> {t('statsTime')}
                  </dt>
                  <dd className="text-lg font-bold tabular-nums text-[#E8E2D8]" dir="ltr">
                    {fmtTime(stats.time)}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#050707] p-3">
                  <dt className="text-[11px] text-[#AAA9A3]">{t('statsFalls')}</dt>
                  <dd className="text-lg font-bold tabular-nums text-[#E8E2D8]">{stats.deaths}</dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                <button
                  onClick={() => startGame(null)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#C5A06A] px-6 py-3 font-bold text-[#050707] transition hover:bg-[#E0BD86]"
                >
                  <RotateCcw className="size-4" /> {t('playAgain')}
                </button>
                <button onClick={() => setShowCollection(true)} className="rounded-xl border border-[#E8E2D8]/20 px-6 py-3 text-[#E8E2D8] transition hover:bg-[#E8E2D8]/10">
                  {t('viewCollection')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
