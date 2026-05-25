import type { KingdomStats, RuleChoice, RuleDilemma } from '../types/game'
import {
  RULES_CATALOG,
  applySpecialGold,
  toRuleChoices,
  type RuleDilemmaTemplate,
} from './rulesCatalog'

function scoreTemplate(
  t: RuleDilemmaTemplate,
  stats: KingdomStats,
  recentIds: string[],
): number {
  let score = t.weight ?? 1
  if (recentIds[0] === t.id) return 0
  if (recentIds.slice(1, 4).includes(t.id)) score = Math.max(1, score - 4)
  else if (recentIds.includes(t.id)) score = Math.max(1, score - 2)

  if (t.tags.includes('food') && stats.food < 35) score += 3
  if (t.tags.includes('famine') && stats.food < 45) score += 2
  if (t.tags.includes('war') && stats.army < 40) score += 2
  if (t.tags.includes('riot') && stats.morale < 40) score += 3
  if (t.tags.includes('gold') && stats.gold < 30) score += 2
  return score
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

export function pickRuleDilemma(
  stats: KingdomStats,
  recentIds: string[],
  options?: { crisisBias?: boolean },
): RuleDilemma {
  const eligible = RULES_CATALOG.filter((t) => scoreTemplate(t, stats, recentIds) > 0)
  const pool = eligible.length > 0 ? eligible : RULES_CATALOG

  const weighted = pool.flatMap((t) => {
    let w = Math.max(1, scoreTemplate(t, stats, recentIds))
    if (options?.crisisBias && (t.tags.includes('riot') || t.tags.includes('famine') || t.tags.includes('war'))) {
      w += 4
    }
    return Array.from({ length: w }, () => t)
  })

  const template =
    weighted[Math.floor(Math.random() * weighted.length)] ?? pool[0]!
  const text = template.texts[Math.floor(Math.random() * template.texts.length)]!
  const choices = shuffle(toRuleChoices(template.choices, template.id))

  return {
    id: template.id,
    scene: template.scene,
    speaker: template.speaker,
    role: template.role,
    text,
    tags: template.tags,
    choices,
  }
}

export function resolveRuleChoice(
  dilemma: RuleDilemma,
  choice: RuleChoice,
  stats: KingdomStats,
): { stats: KingdomStats; extraGold: number } {
  const next = { ...stats }
  const keys = ['gold', 'food', 'army', 'morale', 'prestige'] as const
  for (const k of keys) {
    if (choice.delta[k] !== undefined) {
      next[k] = Math.max(0, Math.min(100, next[k] + choice.delta[k]!))
    }
  }
  const extraGold = applySpecialGold(dilemma.id, choice.quality)
  if (extraGold) next.gold = Math.min(100, next.gold + extraGold)
  return { stats: next, extraGold }
}
