import { G, solid, decorateSolids, generateWallGlyphs } from '../palette'

export const LEVEL_2 = {
  id: 2,
  worldW: 6500,
  theme: 'saqqara', // deep subterranean lapis & limestone crypts
  baseDarkness: 0.68,
  darkStart: 200,
  darkEnd: 5900,
  chamberWall: { start: 300, end: 5750 },
  requiredArtifacts: ['statuette', 'papyrus'],
  artifacts: [
    { id: 'statuette', x: 2450, y: 142 },
    { id: 'papyrus', x: 4920, y: 138 },
  ],
  solids: decorateSolids([
    solid(-100, G, 1150, 220),
    solid(450, 360, 140, 80),
    solid(1220, G, 880, 220),
    solid(2280, G, 760, 220),
    solid(2380, 220, 160, 35),
    solid(3240, G, 920, 220),
    solid(3660, 230, 260, 100),
    solid(3760, 330, 160, 110),
    solid(4360, G, 820, 220),
    solid(5350, G, 1250, 220),
    solid(300, -300, 5450, 360, 'ceiling'),
  ], 19),
  ledges: [
    { x: 720, y: 310, w: 120 },
    { x: 900, y: 230, w: 120 },
    { x: 1550, y: 340, w: 130 },
    { x: 2150, y: 330, w: 110 },
    { x: 2260, y: 240, w: 110 },
    { x: 4620, y: 330, w: 115 },
    { x: 4760, y: 235, w: 115 },
    { x: 4860, y: 175, w: 125 },
  ],
  SecretLedges: [
    { x: 3500, y: 310, w: 110, secret: true },
  ],
  movers: [
    { x: 1040, y: 380, w: 120, ax: 140, ay: 0, period: 3.8, phase: 0 },
    { x: 3060, y: 400, w: 120, ax: 140, ay: -70, period: 4.0, phase: 0 },
    { x: 5190, y: 400, w: 120, ax: 130, ay: 0, period: 3.4, phase: Math.PI / 2 },
  ],
  crumbling: [
    { id: 'c1', x: 2090, y: 410, w: 95 },
    { id: 'c2', x: 2190, y: 410, w: 85 },
    { id: 'c3', x: 4180, y: 410, w: 85 },
    { id: 'c4', x: 4270, y: 410, w: 85 },
  ],
  windDrafts: [
    { x: 1820, y: 170, w: 90, h: 270 },
    { x: 2620, y: 150, w: 90, h: 290 },
    { x: 4460, y: 160, w: 95, h: 280 },
  ],
  spikes: [
    { x: 1420, w: 50 },
    { x: 2820, w: 60 },
    { x: 4720, w: 50 },
  ].map((s) => ({ ...s, hit: { x: s.x + 3, y: G - 16, w: s.w - 6, h: 16 } })),
  fires: [
    { x: 3380, period: 2.5, on: 1.0, offset: 0 },
    { x: 3520, period: 2.5, on: 1.0, offset: 1.25 },
    { x: 5040, period: 2.4, on: 0.95, offset: 0.6 },
  ].map((f) => ({ ...f, hit: { x: f.x + 5, y: G - 140, w: 26, h: 140 } })),
  enemies: [
    { id: 's2_1', type: 'scarab', x: 1650, y: G - 24, minX: 1500, maxX: 1980, vx: 110 },
    { id: 's2_2', type: 'ba', x: 2450, y: 240, baseY: 240, minX: 2250, maxX: 2750, vx: 120, amp: 36 },
    { id: 's2_3', type: 'ushabti', x: 3960, y: G - 54, minX: 3820, maxX: 4120, vx: 75 },
    { id: 's2_4', type: 'cobra', x: 4600, y: G - 48, dir: -1, period: 2.8, offset: 0.2 },
    { id: 's2_5', type: 'ba', x: 4850, y: 220, baseY: 220, minX: 4650, maxX: 5100, vx: 130, amp: 32 },
  ],
  fakeWall: { x: 3660, y: 330, w: 100, h: 110 },
  door: { x: 5560, y: 60, w: 50, h: 380 },
  lever: null, // Opened by heavy pressure plate using Ka Stomp!
  plates: [
    { id: 'p1', x: 5420, w: 64, requiresStomp: true, opensDoor: true },
  ],
  mirrors: [],
  gate: { x: 5920, w: 340, cx: 6090, doorL: 5990, doorR: 6190 },
  checkpoints: [80, 1260, 2320, 3280, 4400, 5380],
  torchesDark: [380, 740, 1320, 1740, 2360, 2760, 3320, 3720, 4420, 4820, 5420],
  braziers: [140, 5780, 6340],
  wallGlyphs: generateWallGlyphs(340, 5700, 42),
  zones: [
    { n: '05', start: 0, en: 'SAQQARA DARK DESCENT', key: '05' },
    { n: '06', start: 2200, en: 'CORRIDOR OF USHABTI GUARDS', key: '06' },
    { n: '07', start: 4300, en: 'HALL OF SACRED PAPYRI', key: '07' },
    { n: '08', start: 5700, en: 'THE UNDERWORLD GATE', key: '08' },
  ],
}
