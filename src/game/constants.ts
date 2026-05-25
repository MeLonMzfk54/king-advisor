import type { KingdomStats } from '../types/game'

export const INITIAL_STATS: KingdomStats = {
  gold: 50,
  food: 50,
  army: 40,
  morale: 55,
  prestige: 45,
}

export const STAT_BOUNDS = { min: 0, max: 100 } as const

export const TURN_LIMIT = 25

export const ACTION_LABELS: Record<string, string> = {
  aid_peasants: 'Помощь крестьянам',
  raise_taxes: 'Поднять налоги',
  prepare_army: 'Готовить армию',
  distribute_grain: 'Раздать зерно',
  negotiate_peace: 'Мирные переговоры',
  declare_war: 'Объявить войну',
  refuse_war: 'Отказ от войны',
  invest_trade: 'Торговые инвестиции',
  punish_nobles: 'Наказать знать',
  forgive_debt: 'Простить долги',
  ignore: 'Бездействие',
  unknown: 'Неясный приказ',
}
