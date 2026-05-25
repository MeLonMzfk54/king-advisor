import type { GameOverReason, KingdomStats } from '../types/game'
import { TURN_LIMIT } from './constants'

export function checkGameOver(stats: KingdomStats): GameOverReason | null {
  if (stats.morale <= 0) {
    return {
      title: 'Бунт сверг короля',
      message: 'Народ потерял веру в вас. Трон пустует.',
    }
  }
  if (stats.food <= 0 && stats.morale < 20) {
    return {
      title: 'Голодный бунт',
      message: 'Амбары пусты, город в огне. Королевство рушится.',
    }
  }
  if (stats.army <= 0 && stats.prestige < 25) {
    return {
      title: 'Вторжение',
      message: 'Без армии границы не удержать. Враги взяли столицу.',
    }
  }
  if (stats.gold <= 0 && stats.prestige < 20) {
    return {
      title: 'Банкротство',
      message: 'Казна пуста, кредиторы и враги разделили корону.',
    }
  }
  return null
}

export function checkVictory(stats: KingdomStats, turn: number): GameOverReason | null {
  if (turn > TURN_LIMIT) {
    const avg =
      (stats.gold + stats.food + stats.army + stats.morale + stats.prestige) / 5
    if (avg >= 45) {
      return {
        title: 'Мудрое правление',
        message: `Вы продержались ${TURN_LIMIT} советов. Королевство процветает под вашей короной.`,
      }
    }
    return {
      title: 'Трудные времена',
      message: `${TURN_LIMIT} советов позади, но королевство ослабло. История запомнит вас неоднозначно.`,
    }
  }
  return null
}
