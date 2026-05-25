import type { ResourceKey, StatDelta } from '../types/game'

export interface StatPreview {
  key: ResourceKey
  icon: string
  label: string
  value: number
  tone: 'up' | 'down' | 'mixed'
}

const STAT_ICONS: Record<ResourceKey, string> = {
  gold: '◎',
  food: '◈',
  army: '⚔',
  morale: '♛',
  prestige: '✦',
}

const STAT_LABELS: Record<ResourceKey, string> = {
  gold: 'казна',
  food: 'запасы',
  army: 'армия',
  morale: 'народ',
  prestige: 'престиж',
}

export function getChoicePreviews(
  delta: StatDelta,
  extraGold?: number,
): StatPreview[] {
  const previews: StatPreview[] = []
  const keys = ['gold', 'food', 'army', 'morale', 'prestige'] as const

  for (const key of keys) {
    let v = delta[key] ?? 0
    if (key === 'gold' && extraGold) v += extraGold
    if (v === 0) continue
    previews.push({
      key,
      icon: STAT_ICONS[key],
      label: STAT_LABELS[key],
      value: v,
      tone: v > 0 ? 'up' : 'down',
    })
  }

  return previews.slice(0, 4)
}
