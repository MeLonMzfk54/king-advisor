import type { KingdomStats, StatDelta } from '../types/game'

export function applyDelta(stats: KingdomStats, delta: StatDelta): KingdomStats {
  const next = { ...stats }
  const keys = ['gold', 'food', 'army', 'morale', 'prestige'] as const
  for (const k of keys) {
    if (delta[k] !== undefined) {
      next[k] = Math.max(0, Math.min(100, next[k] + delta[k]!))
    }
  }
  return next
}
