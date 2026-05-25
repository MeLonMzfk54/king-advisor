import type { GameAction, KingdomStats, StatDelta, Dilemma } from '../types/game'

const BASE: Record<GameAction, StatDelta> = {
  aid_peasants: { gold: -8, food: -5, morale: 12, prestige: 2 },
  raise_taxes: { gold: 15, morale: -10, prestige: -3 },
  prepare_army: { gold: -12, army: 14, morale: -3, food: -4 },
  distribute_grain: { food: -15, morale: 18, prestige: 3 },
  negotiate_peace: { gold: -5, prestige: 8, army: -2, morale: 5 },
  declare_war: { army: -8, gold: -10, prestige: 5, morale: -5 },
  refuse_war: { prestige: -6, morale: 4, army: -2 },
  invest_trade: { gold: -10, prestige: 4 },
  punish_nobles: { gold: 8, morale: 6, prestige: -4 },
  forgive_debt: { gold: -6, morale: 8, prestige: 5 },
  ignore: { morale: -8, prestige: -4 },
  unknown: { morale: -3 },
}

function dilemmaModifier(dilemma: Dilemma, action: GameAction): StatDelta {
  const m: StatDelta = {}
  if (dilemma.id === 'drought' && action === 'aid_peasants') {
    m.food = 5
    m.morale = 5
  }
  if (dilemma.id === 'war_neighbors' && action === 'prepare_army') {
    m.army = 6
    m.prestige = 3
  }
  if (dilemma.id === 'bread_riot' && action === 'distribute_grain') {
    m.morale = 8
  }
  if (dilemma.id === 'merchant_deal' && action === 'invest_trade') {
    m.gold = 18
  }
  if (dilemma.id === 'army_pay' && action === 'raise_taxes') {
    m.morale = -5
  }
  if (dilemma.id === 'alliance' && action === 'negotiate_peace') {
    m.prestige = 6
  }
  if (dilemma.id === 'plague' && action === 'aid_peasants') {
    m.morale = 6
    m.prestige = 2
  }
  if (dilemma.id === 'flood' && action === 'aid_peasants') {
    m.morale = 8
    m.gold = -4
  }
  if (dilemma.id === 'church' && action === 'forgive_debt') {
    m.morale = 5
    m.prestige = 4
  }
  if (dilemma.id === 'mine' && action === 'invest_trade') {
    m.gold = 14
  }
  if (dilemma.id === 'spy' && action === 'negotiate_peace') {
    m.prestige = 5
    m.gold = 6
  }
  if (dilemma.id === 'harvest' && action === 'distribute_grain') {
    m.food = 12
  }
  if (dilemma.id === 'harvest' && action === 'invest_trade') {
    m.gold = 12
    m.food = -5
  }
  if (action === 'ignore' && dilemma.tags.includes('riot')) {
    m.morale = -12
  }
  return m
}

export function computeEffects(
  action: GameAction,
  dilemma: Dilemma,
): StatDelta {
  const base = { ...BASE[action] }
  const mod = dilemmaModifier(dilemma, action)
  const keys = ['gold', 'food', 'army', 'morale', 'prestige'] as const
  const result: StatDelta = {}
  for (const k of keys) {
    const v = (base[k] ?? 0) + (mod[k] ?? 0)
    if (v !== 0) result[k] = v
  }
  return result
}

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

export function describeOutcome(
  action: GameAction,
  delta: StatDelta,
  dilemma: Dilemma,
): string {
  const parts: string[] = []
  if (delta.gold) parts.push(`казна ${delta.gold > 0 ? '+' : ''}${delta.gold}`)
  if (delta.food) parts.push(`запасы ${delta.food > 0 ? '+' : ''}${delta.food}`)
  if (delta.army) parts.push(`армия ${delta.army > 0 ? '+' : ''}${delta.army}`)
  if (delta.morale) parts.push(`народ ${delta.morale > 0 ? '+' : ''}${delta.morale}`)
  if (delta.prestige) parts.push(`престиж ${delta.prestige > 0 ? '+' : ''}${delta.prestige}`)

  const contexts: [string, GameAction, string][] = [
    ['drought', 'aid_peasants', 'Крестьяне получили воду и семена.'],
    ['war_neighbors', 'prepare_army', 'Лагеря на границе наполнились солдатами.'],
    ['bread_riot', 'distribute_grain', 'Толпа рассеялась, пекари работают до ночи.'],
    ['plague', 'aid_peasants', 'Лекари разъехались по деревням.'],
    ['flood', 'aid_peasants', 'Рабочие восстанавливают мельницы и мосты.'],
    ['merchant_deal', 'invest_trade', 'Караван отправился в путь с вашей печатью.'],
    ['spy', 'punish_nobles', 'Площадь видела казнь — враги задумались.'],
    ['mine', 'invest_trade', 'Шахты зазвенели кирками.'],
  ]
  const matched = contexts.find(([id, a]) => dilemma.id === id && action === a)
  const context = matched
    ? matched[2]
    : action === 'ignore'
      ? 'Советники перешёптываются — ваш ответ не всем по душе.'
      : 'Двор отреагировал на ваш приказ.'

  const statsLine = parts.length ? ` (${parts.join(', ')})` : ''
  return `${context}${statsLine}`
}
