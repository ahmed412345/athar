import { G, solid, decorateSolids, generateWallGlyphs } from '../palette'

export const LEVEL_3 = {
  id: 3,
  worldW: 6400,
  theme: 'maat', // Celestial golden & obsidian hall of Ma'at
  baseDarkness: 0.25,
  darkStart: 2200,
  darkEnd: 4600,
  chamberWall: { start: 2150, end: 4650 },
  requiredArtifacts: ['amulet', 'vessel', 'scarab', 'statuette', 'papyrus'],
  artifacts: [], // All 5 relics are already gathered or can be reviewed; any missing ones spawn here as backup!
  solids: decorateSolids([
    solid(-100, G, 1180, 220),
    solid(520, 360, 150, 80),
    solid(1280, G, 860, 220),
    solid(2360, G, 880, 220),
    solid(3480, G, 920, 220),
    solid(4660, G, 1800, 220),
    solid(2150, -300, 2500, 360, 'ceiling'),
  ], 77),
  ledges: [
    { x: 820, y: 310, w: 130 },
    { x: 1580, y: 320, w: 140 },
    { x: 1780, y: 230, w: 140 },
    { x: 2660, y: 320, w: 130 },
    { x: 2880, y: 230, w: 130 },
    { x: 3780, y: 310, w: 140 },
    { x: 4020, y: 220, w: 140 },
  ],
  SecretLedges: [
    { x: 1080, y: 280, w: 130, secret: true },
    { x: 3290, y: 330, w: 140, secret: true },
  ],
  movers: [
    { x: 2160, y: 390, w: 130, ax: 160, ay: -50, period: 3.6, phase: 0 },
    { x: 4430, y: 390, w: 140, ax: 170, ay: -40, period: 3.4, phase: 0 },
  ],
  crumbling: [
    { id: 'm_c1', x: 1110, y: 410, w: 110 },
    { id: 'm_c2', x: 3280, y: 410, w: 130 },
  ],
  windDrafts: [
    { x: 1420, y: 160, w: 95, h: 280 },
    { x: 3620, y: 160, w: 95, h: 280 },
  ],
  spikes: [
    { x: 1680, w: 50 },
    { x: 2780, w: 60 },
    { x: 3920, w: 60 },
  ].map((s) => ({ ...s, hit: { x: s.x + 3, y: G - 16, w: s.w - 6, h: 16 } })),
  fires: [
    { x: 2540, period: 2.3, on: 0.95, offset: 0 },
    { x: 3040, period: 2.3, on: 0.95, offset: 1.1 },
    { x: 4220, period: 2.2, on: 0.9, offset: 0.5 },
  ].map((f) => ({ ...f, hit: { x: f.x + 5, y: G - 140, w: 26, h: 140 } })),
  enemies: [
    { id: 'm_e1', type: 'scarab', x: 1550, y: G - 24, minX: 1320, maxX: 1650, vx: 120 },
    { id: 'm_e2', type: 'ushabti', x: 2650, y: G - 54, minX: 2420, maxX: 2740, vx: 85 },
    { id: 'm_e3', type: 'ba', x: 2920, y: 210, baseY: 210, minX: 2680, maxX: 3180, vx: 135, amp: 38 },
    { id: 'm_e4', type: 'cobra', x: 3860, y: G - 48, dir: -1, period: 2.6, offset: 0.3 },
    { id: 'm_e5', type: 'apophis', x: 5020, y: 250, baseY: 250, minX: 4780, maxX: 5260, vx: 150, amp: 55 },
  ],
  fakeWall: null,
  door: { x: 5360, y: 60, w: 50, h: 380 },
  lever: null,
  plates: [
    { id: 'mp1', x: 4820, w: 64, requiresStomp: true, opensDoor: false },
  ],
  // Solar mirrors that need to be aligned (angleIndex === targetAngle) to open the final sanctum door
  mirrors: [
    { id: 'mir1', x: 4980, y: G, angle: 0, target: 1 },
    { id: 'mir2', x: 5180, y: G, angle: 2, target: 1 },
  ],
  gate: { x: 5760, w: 340, cx: 5930, doorL: 5830, doorR: 6030 },
  checkpoints: [80, 1320, 2400, 3520, 4700, 5450],
  torchesDark: [2280, 2680, 3120, 3580, 3980, 4380],
  braziers: [140, 720, 4740, 5580, 6180],
  wallGlyphs: generateWallGlyphs(2180, 4620, 99),
  zones: [
    { n: '09', start: 0, en: "HALL OF RA'S MIRRORS", key: '09' },
    { n: '10', start: 2150, en: 'SUSPENDED BRIDGE OF KA', key: '10' },
    { n: '11', start: 4650, en: "SANCTUARY OF MA'AT", key: '11' },
    { n: '12', start: 5600, en: 'THE ETERNAL GATE OF TIME', key: '12' },
  ],
}
