import type { Dilemma, GameAction, ParsedDecision, ParsedAlternative } from '../types/game'
import { ACTION_LABELS } from '../game/constants'
import { normalizeInput, matchesToken } from './textNormalize'

const CONFIDENCE_THRESHOLD = 0.42

/** Ключевые корни по действиям (подстроки в нормализованном тексте) */
const ACTION_KEYWORDS: Record<Exclude<GameAction, 'unknown'>, string[]> = {
  aid_peasants: [
    'крестьян',
    'крестьянин',
    'фермер',
    'помощ',
    'помог',
    'засух',
    'семен',
    'поле',
    'деревн',
    'вод',
    'посев',
    'бедн',
    'голодающ',
    'леч',
    'лекар',
    'карант',
    'больниц',
    'трав',
    'восстанов',
    'пострадав',
    'жертв',
    'храм',
    'пожертв',
    'подел',
    'излиш',
  ],
  raise_taxes: [
    'налог',
    'налоги',
    'дань',
    'облож',
    'подат',
    'сбор',
    'богат',
    'дворян',
    'знат',
    'казн',
    'пошлин',
    'десятин',
    'собер',
    'подним',
    'увелич',
    'взим',
    'добыч',
  ],
  prepare_army: [
    'арми',
    'войск',
    'солдат',
    'легион',
    'готов',
    'мобилиз',
    'оруж',
    'границ',
    'оборон',
    'укреп',
    'страж',
    'отряд',
    'охран',
    'патрул',
    'поход',
  ],
  distribute_grain: [
    'хлеб',
    'зерн',
    'мук',
    'разда',
    'амбар',
    'закром',
    'накорм',
    'продоволь',
    'пекар',
    'бунт',
    'толп',
    'народ',
    'корм',
    'голод',
    'запас',
    'запасит',
    'бежен',
  ],
  negotiate_peace: [
    'мир',
    'переговор',
    'дипломат',
    'союз',
    'посол',
    'договор',
    'примир',
    'соглаш',
    'перемири',
    'не воевать',
    'допрос',
    'обмен',
    'принять союз',
    'заключ',
  ],
  declare_war: [
    'войн',
    'атак',
    'напаст',
    'захват',
    'удар',
    'враг',
    'первым',
    'объяв',
    'поход',
    'нашеств',
  ],
  refuse_war: [
    'отказ',
    'отклон',
    'не готов',
    'отступ',
    'без войны',
    'не соглас',
    'холодн',
    'подожд',
    'тянуть',
  ],
  invest_trade: [
    'торгов',
    'караван',
    'контракт',
    'купец',
    'влож',
    'инвест',
    'рынок',
    'продаж',
    'продай',
    'продать',
    'шахт',
    'руд',
    'серебр',
    'финанс',
    'поддерж',
  ],
  punish_nobles: [
    'наказ',
    'казн',
    'повес',
    'конфиск',
    'штраф',
    'граф',
    'мятеж',
    'главар',
    'предвод',
    'шпион',
    'темниц',
  ],
  forgive_debt: [
    'прост',
    'долг',
    'спис',
    'амнист',
    'пощад',
    'смягч',
    'сниз',
    'урез',
    'сократ',
    'отпуст',
    'выкуп',
    'щедр',
  ],
  ignore: [
    'ничего',
    'молч',
    'подожд',
    'не мое',
    'без дел',
    'игнор',
    'отмах',
    'сами',
    'отлож',
    'не трог',
    'остав',
    'откаж',
    'разгон',
    'стража разгон',
    'заплат',
    'выкуп разбой',
  ],
}

/** Доп. веса, если в тексте есть слова из подсказки дилеммы */
function scoreOptionExamples(text: string, dilemma: Dilemma): Partial<Record<GameAction, number>> {
  const bonus: Partial<Record<GameAction, number>> = {}
  for (const opt of dilemma.options) {
    const example = normalizeInput(opt.example)
    for (const word of example.split(' ')) {
      if (word.length >= 4 && matchesToken(text, word)) {
        bonus[opt.action] = (bonus[opt.action] ?? 0) + 4
      }
    }
    if (text.includes(normalizeInput(opt.label).slice(0, 6))) {
      bonus[opt.action] = (bonus[opt.action] ?? 0) + 3
    }
  }
  return bonus
}

function scoreAllActions(text: string, dilemma: Dilemma): Map<GameAction, number> {
  const scores = new Map<GameAction, number>()

  for (const [action, keywords] of Object.entries(ACTION_KEYWORDS) as [
    Exclude<GameAction, 'unknown'>,
    string[],
  ][]) {
    let s = 0
    for (const kw of keywords) {
      if (matchesToken(text, kw)) s += kw.length >= 5 ? 2 : 1.5
    }
    if (s > 0) scores.set(action, s)
  }

  const exampleBonus = scoreOptionExamples(text, dilemma)
  for (const [action, bonus] of Object.entries(exampleBonus)) {
    const a = action as GameAction
    scores.set(a, (scores.get(a) ?? 0) + bonus)
  }

  const allowed = new Set(dilemma.options.map((o) => o.action))
  for (const [action, value] of scores) {
    if (!allowed.has(action) && action !== 'ignore') {
      scores.set(action, value * 0.35)
    }
  }

  return scores
}

function topAlternatives(
  scores: Map<GameAction, number>,
  dilemma: Dilemma,
  limit = 3,
): ParsedAlternative[] {
  const sorted = [...scores.entries()]
    .filter(([a]) => a !== 'unknown')
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)

  return sorted.map(([action, score]) => {
    const opt = dilemma.options.find((o) => o.action === action)
    return {
      action,
      label: opt?.label ?? ACTION_LABELS[action] ?? action,
      score,
    }
  })
}

export function parseDecisionRules(input: string, dilemma: Dilemma): ParsedDecision {
  const text = normalizeInput(input)
  if (!text) {
    return {
      action: 'unknown',
      confidence: 0,
      summary: 'Пустой приказ',
      source: 'rules',
      needsClarification: true,
      alternatives: dilemma.options.slice(0, 3).map((o) => ({
        action: o.action,
        label: o.label,
        score: 0,
      })),
    }
  }

  const scores = scoreAllActions(text, dilemma)
  const sorted = topAlternatives(scores, dilemma, 4)
  const best = sorted[0]
  const second = sorted[1]

  if (!best || best.score < 1.5) {
    return {
      action: 'unknown',
      confidence: 0,
      summary: 'Советники не разобрали приказ',
      source: 'rules',
      needsClarification: true,
      alternatives:
        sorted.length > 0
          ? sorted
          : dilemma.options.map((o) => ({ action: o.action, label: o.label, score: 0 })),
    }
  }

  const confidence = Math.min(1, best.score / 10)
  const ambiguous =
    confidence < CONFIDENCE_THRESHOLD ||
    (second && second.score >= best.score * 0.75 && best.score < 6)

  const summary = `Приказ: ${ACTION_LABELS[best.action] ?? best.action}`

  return {
    action: ambiguous ? 'unknown' : best.action,
    confidence: ambiguous ? confidence : Math.max(confidence, CONFIDENCE_THRESHOLD),
    summary: ambiguous ? 'Нужно уточнение — выберите, что имели в виду' : summary,
    source: 'rules',
    needsClarification: ambiguous,
    alternatives: sorted.length ? sorted : undefined,
  }
}

export function parseQuickAction(action: GameAction, dilemma: Dilemma): ParsedDecision {
  const opt = dilemma.options.find((o) => o.action === action)
  return {
    action,
    confidence: 1,
    summary: opt ? `Вы выбрали: ${opt.label}` : ACTION_LABELS[action] ?? action,
    source: 'quick',
  }
}
