export const SAVE_KEY = 'kemet-gate-of-time-save-v2'
export const LEGACY_SAVE_KEY = 'kemet-gate-of-time-save-v1'
export const MUTE_KEY = 'kemet-gate-of-time-muted'

export function readSave() {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (raw) {
      const s = JSON.parse(raw)
      if (s && Array.isArray(s.collected)) return s
    }
    // Migrate v1 save if present
    const leg = localStorage.getItem(LEGACY_SAVE_KEY)
    if (leg) {
      const s1 = JSON.parse(leg)
      if (s1 && Array.isArray(s1.collected)) {
        return {
          level: 1,
          unlockedLevels: [1],
          collected: s1.collected,
          cp: s1.cp || 0,
          elapsed: s1.elapsed || 0,
          lever: !!s1.lever,
          deaths: s1.deaths || 0,
          enemiesDefeated: 0,
          completed: !!s1.completed,
          savedAt: s1.savedAt || Date.now(),
        }
      }
    }
  } catch {}
  return null
}

export function writeSave(g) {
  if (typeof window === 'undefined' || !g) return
  try {
    const prev = readSave()
    const unlockedSet = new Set(prev?.unlockedLevels || [1])
    unlockedSet.add(g.levelId || 1)
    if (g.unlockedLevels) {
      for (const lv of g.unlockedLevels) unlockedSet.add(lv)
    }
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        level: g.levelId || 1,
        unlockedLevels: [...unlockedSet].sort(),
        collected: [...g.collected],
        cp: g.cp,
        elapsed: g.elapsed,
        lever: g.lever,
        deaths: g.deaths,
        enemiesDefeated: g.enemiesDefeated || 0,
        completed: !!g.completed,
        savedAt: Date.now(),
      }),
    )
  } catch {}
}

export function clearSave() {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(SAVE_KEY)
    localStorage.removeItem(LEGACY_SAVE_KEY)
  } catch {}
}
