import type { KingdomMood, KingdomStats, SceneId } from '../types/game'

export const QUALITY_META = {
  good: { label: 'Мудрый ход', icon: '✓', class: 'quality-good' },
  bad: { label: 'Опасный приказ', icon: '✗', class: 'quality-bad' },
  risky: { label: 'Спорное решение', icon: '⚖', class: 'quality-risky' },
} as const

export const SCENE_META: Record<
  SceneId,
  { title: string; symbol: string; class: string }
> = {
  court: { title: 'Тронный зал', symbol: '♔', class: 'scene-court' },
  famine: { title: 'Засуха', symbol: '🌾', class: 'scene-famine' },
  war: { title: 'Граница', symbol: '⚔', class: 'scene-war' },
  riot: { title: 'Город', symbol: '🔥', class: 'scene-riot' },
  trade: { title: 'Рынок', symbol: '⚖', class: 'scene-trade' },
  plague: { title: 'Чума', symbol: '☠', class: 'scene-plague' },
  church: { title: 'Храм', symbol: '✦', class: 'scene-church' },
  diplomacy: { title: 'Посольство', symbol: '🕊', class: 'scene-diplomacy' },
  mine: { title: 'Шахты', symbol: '⛏', class: 'scene-mine' },
  spy: { title: 'Темница', symbol: '🗝', class: 'scene-spy' },
  harvest: { title: 'Жатва', symbol: '🌾', class: 'scene-harvest' },
  bandits: { title: 'Тракт', symbol: '🏹', class: 'scene-bandits' },
}

export function getKingdomMood(stats: KingdomStats): KingdomMood {
  const avg =
    (stats.gold + stats.food + stats.army + stats.morale + stats.prestige) / 5
  if (avg >= 62) return 'prosperous'
  if (avg >= 42) return 'stable'
  if (avg >= 24) return 'troubled'
  return 'crisis'
}

export const MOOD_META: Record<
  KingdomMood,
  { title: string; description: string; class: string }
> = {
  prosperous: {
    title: 'Процветание',
    description: 'Земли дышат силой, двор поёт хвалу короне.',
    class: 'mood-prosperous',
  },
  stable: {
    title: 'Равновесие',
    description: 'Королевство держится, но буря может близиться.',
    class: 'mood-stable',
  },
  troubled: {
    title: 'Тревога',
    description: 'Вести тревожны — народ и советники нервны.',
    class: 'mood-troubled',
  },
  crisis: {
    title: 'Кризис',
    description: 'Трон шатается. Один неверный шаг — и конец.',
    class: 'mood-crisis',
  },
}

export function formatStatChanges(delta: {
  gold?: number
  food?: number
  army?: number
  morale?: number
  prestige?: number
}): string {
  const parts: string[] = []
  if (delta.gold) parts.push(`казна ${fmt(delta.gold)}`)
  if (delta.food) parts.push(`запасы ${fmt(delta.food)}`)
  if (delta.army) parts.push(`армия ${fmt(delta.army)}`)
  if (delta.morale) parts.push(`народ ${fmt(delta.morale)}`)
  if (delta.prestige) parts.push(`престиж ${fmt(delta.prestige)}`)
  return parts.join(', ')
}

function fmt(n: number) {
  return n > 0 ? `+${n}` : `${n}`
}
