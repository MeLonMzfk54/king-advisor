import type { ChoiceQuality, KingdomStats } from '../types/game'

const PORTRAITS: Record<string, string> = {
  'Канцлер Эдмунд': '📜',
  'Генерал Роланд': '⚔️',
  'Мэр города': '🏛️',
  'Граф Вильгельм': '👑',
  'Торговец Марко': '💰',
  'Целительница Агата': '🌿',
  'Капитан стражи': '🛡️',
  'Посол Альдрика': '🕊️',
  'Верховный жрец': '✦',
  'Глава разведки': '🗝️',
  'Мастер рудников': '⛏️',
  'Хроникёр': '📖',
}

const QUIPS: Record<ChoiceQuality, string[]> = {
  good: [
    'Двор вздохнул с облегчением.',
    'Так держать, ваше величество!',
    'Мудрое решение запомнят в песнях.',
  ],
  bad: [
    'Советники бледнеют…',
    'Это запомнят недобрым словом.',
    'Корона дрогнула от вашего гнева.',
  ],
  risky: [
    'Половина зала кивает, половина — нет.',
    'Рискованно, но вы король.',
    'История покажет, был ли ход оправдан.',
  ],
}

const SEASONS = ['Зима', 'Весна', 'Лето', 'Осень'] as const

export function getAdvisorPortrait(speaker: string): string {
  return PORTRAITS[speaker] ?? '👤'
}

export function getAdvisorQuip(quality: ChoiceQuality): string {
  const list = QUIPS[quality]
  return list[Math.floor(Math.random() * list.length)]!
}

export function getSeasonLabel(turn: number): { year: number; season: string } {
  const year = Math.floor((turn - 1) / 4) + 1
  const season = SEASONS[(turn - 1) % 4]!
  return { year, season }
}

/** «Стабильность короны» — как в Reigns: один показатель напряжения */
export function getCrownStability(
  stats: KingdomStats,
  wisdomStreak: number,
  blunderStreak: number,
): number {
  const weighted =
    stats.gold * 0.2 +
    stats.food * 0.22 +
    stats.army * 0.18 +
    stats.morale * 0.25 +
    stats.prestige * 0.15
  const bonus = wisdomStreak * 4
  const penalty = blunderStreak * 9
  return Math.max(0, Math.min(100, Math.round(weighted + bonus - penalty)))
}

export const STREAK_GOOD_THRESHOLD = 3
export const STREAK_BAD_THRESHOLD = 2
