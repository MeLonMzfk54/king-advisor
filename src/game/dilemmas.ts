import type { Dilemma, KingdomStats } from '../types/game'
import { DILEMMA_CATALOG, type DilemmaTemplate } from './dilemmaCatalog'

const RECENT_MEMORY = 5

function scoreTemplate(t: DilemmaTemplate, stats: KingdomStats, recentIds: string[]): number {
  let score = t.weight ?? 1

  if (recentIds[0] === t.id) return 0
  if (recentIds.slice(1, 4).includes(t.id)) score = Math.max(0, score - 4)
  else if (recentIds.slice(4, RECENT_MEMORY).includes(t.id)) score = Math.max(1, score - 2)

  if (t.tags.includes('food') && stats.food < 35) score += 3
  if (t.tags.includes('famine') && stats.food < 45) score += 2
  if (t.tags.includes('war') && stats.army < 40) score += 2
  if (t.tags.includes('riot') && stats.morale < 40) score += 3
  if (t.tags.includes('gold') && stats.gold < 30) score += 2
  if (t.tags.includes('military') && stats.army < 35) score += 2

  return Math.max(0, score)
}

function buildDilemma(template: DilemmaTemplate): Dilemma {
  const textIdx = Math.floor(Math.random() * template.texts.length)
  return {
    id: template.id,
    speaker: template.speaker,
    role: template.role,
    text: template.texts[textIdx]!,
    tags: template.tags,
    weight: template.weight,
    options: template.options,
  }
}

export function pickDilemma(stats: KingdomStats, recentIds: string[]): Dilemma {
  const eligible = DILEMMA_CATALOG.filter((t) => scoreTemplate(t, stats, recentIds) > 0)

  const pool = eligible.length > 0 ? eligible : DILEMMA_CATALOG

  const weighted = pool.flatMap((t) => {
    const w = Math.max(1, scoreTemplate(t, stats, recentIds))
    return Array.from({ length: w }, () => t)
  })

  const template = weighted[Math.floor(Math.random() * weighted.length)] ?? pool[0]!
  return buildDilemma(template)
}

export function getTemplateById(id: string): DilemmaTemplate | undefined {
  return DILEMMA_CATALOG.find((t) => t.id === id)
}
