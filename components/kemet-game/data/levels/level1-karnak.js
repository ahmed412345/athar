import { G, solid, decorateSolids, generateWallGlyphs } from '../palette'

export const LEVEL_1 = {
  id: 1,
  worldW: 6600,
  theme: 'karnak', // sunlit sandstone -> dark chambers
  baseDarkness: 0,
  darkStart: 3980,
  darkEnd: 5860,
  chamberWall: { start: 4100, end: 5760 },
  requiredArtifacts: ['amulet', 'vessel', 'scarab'],
  artifacts: [
    { id: 'amulet', x: 1875, y: 130 },
    { id: 'vessel', x: 2755, y: 172 },
    { id: 'scarab', x: 3510, y: 398 },
  ],
  solids: decorateSolids([
    solid(-100, G, 1250, 220),
    solid(520, 385, 120, 55),
    solid(760, 340, 140, 100),
    solid(1260, G, 900, 220),
    solid(2300, G, 260, 220),
    solid(2960, G, 1000, 220),
    solid(3460, 220, 300, 110),
    solid(3560, 330, 200, 110),
    solid(4100, G, 750, 220),
    solid(5000, G, 1600, 220),
    solid(4100, -300, 1660, 360, 'ceiling'),
  ], 7),
  ledges: [
    { x: 1450, y: 340, w: 120 },
    { x: 1620, y: 250, w: 120 },
    { x: 1800, y: 170, w: 150 },
    { x: 2700, y: 210, w: 110 },
    { x: 4620, y: 340, w: 110 },
    { x: 4810, y: 260, w: 120 },
  ],
  SecretLedges: [
    // Revealed more clearly when Horus Vision is active
    { x: 3260, y: 300, w: 110, secret: true },
  ],
  movers: [
    { x: 2570, y: 400, w: 125, ax: 250, ay: -80, period: 4.6, phase: 0 },
    { x: 3330, y: 400, w: 115, ax: 0, ay: -165, period: 4.2, phase: 0 },
  ],
  crumbling: [],
  windDrafts: [],
  spikes: [
    { x: 2420, w: 50 },
    { x: 3090, w: 60 },
    { x: 5300, w: 50 },
  ].map((s) => ({ ...s, hit: { x: s.x + 3, y: G - 16, w: s.w - 6, h: 16 } })),
  fires: [
    { x: 4330, period: 2.6, on: 1.05, offset: 0 },
    { x: 4520, period: 2.6, on: 1.05, offset: 1.3 },
  ].map((f) => ({ ...f, hit: { x: f.x + 5, y: G - 140, w: 26, h: 140 } })),
  enemies: [
    { id: 'e1', type: 'scarab', x: 1650, y: G - 24, minX: 1350, maxX: 2050, vx: 95 },
    { id: 'e2', type: 'scarab', x: 3250, y: G - 24, minX: 3170, maxX: 3430, vx: 105 },
    { id: 'e3', type: 'cobra', x: 4680, y: G - 48, dir: -1, period: 3.0, offset: 0.5 },
    { id: 'e4', type: 'scarab', x: 5580, y: G - 24, minX: 5490, maxX: 5820, vx: 115 },
  ],
  fakeWall: { x: 3460, y: 330, w: 100, h: 110 },
  door: { x: 5440, y: 60, w: 50, h: 380 },
  lever: { x: 5180 },
  plates: [],
  mirrors: [],
  gate: { x: 5980, w: 340, cx: 6150, doorL: 6050, doorR: 6250 },
  checkpoints: [80, 1300, 2320, 2990, 4130, 5040, 5600],
  torchesDark: [4200, 4450, 4700, 5060, 5320, 5560],
  braziers: [140, 560, 5840, 6420],
  wallGlyphs: generateWallGlyphs(4130, 5740, 21),
  zones: [
    { n: '01', start: 0, en: 'KARNAK TEMPLE ENTRANCE', key: '01' },
    { n: '02', start: 2160, en: 'THE BROKEN CORRIDOR', key: '02' },
    { n: '03', start: 4060, en: 'THE HIDDEN CHAMBERS', key: '03' },
    { n: '04', start: 5760, en: 'FIRST CRYPT GATE', key: '04' },
  ],
}
