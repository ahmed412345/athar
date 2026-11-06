import { LEVEL_1 } from './level1-karnak'
import { LEVEL_2 } from './level2-saqqara'
import { LEVEL_3 } from './level3-maat-hall'

export const LEVELS = [LEVEL_1, LEVEL_2, LEVEL_3]

export function getLevel(levelId) {
  return LEVELS.find((l) => l.id === Number(levelId)) || LEVEL_1
}
