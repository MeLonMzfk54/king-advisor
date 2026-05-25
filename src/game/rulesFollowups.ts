import type { ChoiceQuality, RuleDilemma, StatDelta } from '../types/game'
import { toRuleChoices, type RuleDilemmaTemplate } from './rulesCatalog'

export interface FollowUpTrigger {
  afterDilemmaId: string
  quality: ChoiceQuality
  followUpId: string
}

const g = (
  label: string,
  delta: StatDelta,
  outcome: string,
): { quality: 'good'; label: string; delta: StatDelta; outcome: string } => ({
  quality: 'good',
  label,
  delta,
  outcome,
})
const b = (
  label: string,
  delta: StatDelta,
  outcome: string,
): { quality: 'bad'; label: string; delta: StatDelta; outcome: string } => ({
  quality: 'bad',
  label,
  delta,
  outcome,
})
const r = (
  label: string,
  delta: StatDelta,
  outcome: string,
): { quality: 'risky'; label: string; delta: StatDelta; outcome: string } => ({
  quality: 'risky',
  label,
  delta,
  outcome,
})

/** Сюжеты-продолжения — только после конкретного выбора */
export const FOLLOWUP_TEMPLATES: RuleDilemmaTemplate[] = [
  {
    id: 'famine_aftermath',
    scene: 'famine',
    speaker: 'Канцлер Эдмунд',
    role: 'советник',
    texts: [
      'Последствия засухи: деревни пустеют. Нужен срочный указ.',
      'Пепел на полях — эхо вашего прошлого решения.',
    ],
    tags: ['famine'],
    choices: [
      g('Экстренная помощь', { gold: -14, food: 8, morale: 10 }, 'Удалось спасти часть урожая.'),
      b('Закрыть границы', { food: -10, morale: -12, prestige: -4 }, 'Беженцы застряли за рекой.'),
      r('Взять в долг', { gold: 8, prestige: -6, morale: 4 }, 'Хлеб есть, но кредиторы ждут.'),
    ],
  },
  {
    id: 'grateful_villages',
    scene: 'harvest',
    speaker: 'Мэр города',
    role: 'чиновник',
    texts: [
      'Крестьяне прислали дар зерна — благодарность за помощь.',
      'Деревни шлют делегацию с хлебом и молитвами.',
    ],
    tags: ['peasants'],
    choices: [
      g('Принять с почётом', { food: 10, morale: 8, prestige: 6 }, 'Народ поёт ваше имя.'),
      b('Обложить даром налогом', { gold: 6, morale: -14 }, 'Дары обернулись оскорблением.'),
      r('Раздать знати', { prestige: 4, morale: -4, food: -6 }, 'Двор доволен, простой люд — нет.'),
    ],
  },
  {
    id: 'war_escalation',
    scene: 'war',
    speaker: 'Генерал Роланд',
    role: 'военачальник',
    texts: [
      'Враг перешёл границу! Ваш прошлый приказ не остановил их.',
      'Город на границе горит — нужен немедленный ответ.',
    ],
    tags: ['war'],
    choices: [
      g('Отступить к столице', { army: 8, food: -6, morale: 4 }, 'Столица укреплена, земли потеряны.'),
      b('Контратака', { army: -18, gold: -12, prestige: 2 }, 'Поле усеяно знамёнами обеих сторон.'),
      r('Подкупить вождей', { gold: -16, army: 2, prestige: -4 }, 'Враг замедлился, казна опустела.'),
    ],
  },
  {
    id: 'riot_echo',
    scene: 'riot',
    speaker: 'Капитан стражи',
    role: 'стража',
    texts: [
      'После крови на площади — новые мятежники.',
      'Город не забыл разгон. Сегодня снова толпа.',
    ],
    tags: ['riot'],
    choices: [
      g('Выступить перед народом', { morale: 12, prestige: 4, gold: -4 }, 'Король говорил — толпа слушала.'),
      b('Ввести комендантский час', { army: -6, morale: -14, prestige: -6 }, 'Улицы пусты, ненависть растёт.'),
      r('Повесить зачинщиков', { morale: -6, prestige: -8, army: 2 }, 'Страх удержал город на неделю.'),
    ],
  },
  {
    id: 'trade_boom',
    scene: 'trade',
    speaker: 'Торговец Марко',
    role: 'купец',
    texts: [
      'Ваш контракт принёс прибыль — купцы просят новых прав.',
      'Рынок ожил. Как распорядиться выгодой?',
    ],
    tags: ['trade'],
    choices: [
      g('Расширить рынок', { gold: -8, prestige: 8, morale: 6 }, 'Торговля процветает.'),
      b('Монополия короны', { gold: 12, morale: -10, prestige: -4 }, 'Купцы ушли к соседям.'),
      r('Пожертвовать храму', { gold: -6, morale: 8, prestige: 6 }, 'Колокола звонят, казна легче.'),
    ],
  },
  {
    id: 'plague_echo',
    scene: 'plague',
    speaker: 'Целительница Агата',
    role: 'лекарь',
    texts: [
      'Эпидемия отступает, но лекари просят постоянную поддержку.',
      'Выжившие благодарны — или требуют ответа за мёртвых.',
    ],
    tags: ['health'],
    choices: [
      g('Основать лазарет', { gold: -10, morale: 10, prestige: 5 }, 'Больные имеют кров.'),
      b('Снова закрыть ворота', { morale: -10, food: -4 }, 'Торговля встала.'),
      r('Налог на выздоровление', { gold: 8, morale: -8 }, 'Серебро есть, доверие — нет.'),
    ],
  },
]

export const FOLLOWUP_TRIGGERS: FollowUpTrigger[] = [
  { afterDilemmaId: 'drought', quality: 'bad', followUpId: 'famine_aftermath' },
  { afterDilemmaId: 'drought', quality: 'good', followUpId: 'grateful_villages' },
  { afterDilemmaId: 'war_neighbors', quality: 'bad', followUpId: 'war_escalation' },
  { afterDilemmaId: 'bread_riot', quality: 'bad', followUpId: 'riot_echo' },
  { afterDilemmaId: 'merchant_deal', quality: 'good', followUpId: 'trade_boom' },
  { afterDilemmaId: 'plague', quality: 'good', followUpId: 'plague_echo' },
  { afterDilemmaId: 'plague', quality: 'bad', followUpId: 'plague_echo' },
]

export function getFollowUpId(
  dilemmaId: string,
  quality: ChoiceQuality,
): string | null {
  const hit = FOLLOWUP_TRIGGERS.find(
    (t) => t.afterDilemmaId === dilemmaId && t.quality === quality,
  )
  return hit?.followUpId ?? null
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

export function buildFollowUpDilemma(followUpId: string): RuleDilemma | null {
  const template = FOLLOWUP_TEMPLATES.find((t) => t.id === followUpId)
  if (!template) return null
  const text = template.texts[Math.floor(Math.random() * template.texts.length)]!
  return {
    id: template.id,
    scene: template.scene,
    speaker: template.speaker,
    role: template.role,
    text,
    tags: [...template.tags, 'followup'],
    choices: shuffle(toRuleChoices(template.choices, template.id)),
  }
}
