import type { ChoiceQuality, RuleChoice, SceneId, StatDelta } from '../types/game'

export interface RuleDilemmaTemplate {
  id: string
  scene: SceneId
  speaker: string
  role: string
  texts: string[]
  tags: string[]
  weight?: number
  choices: [RuleChoiceTemplate, RuleChoiceTemplate, RuleChoiceTemplate]
}

export interface RuleChoiceTemplate {
  quality: ChoiceQuality
  label: string
  delta: StatDelta
  outcome: string
}

const g = (
  label: string,
  delta: StatDelta,
  outcome: string,
): RuleChoiceTemplate => ({ quality: 'good', label, delta, outcome })

const b = (
  label: string,
  delta: StatDelta,
  outcome: string,
): RuleChoiceTemplate => ({ quality: 'bad', label, delta, outcome })

const r = (
  label: string,
  delta: StatDelta,
  outcome: string,
): RuleChoiceTemplate => ({ quality: 'risky', label, delta, outcome })

export const RULES_CATALOG: RuleDilemmaTemplate[] = [
  {
    id: 'drought',
    scene: 'famine',
    speaker: 'Канцлер Эдмунд',
    role: 'советник',
    texts: [
      'Началась засуха. Поля сохнут, крестьяне просят помощи.',
      'Солнце палит без пощады — колодцы мелеют.',
      'Засуха бьёт по урожаю. Деревни могут опустеть.',
    ],
    tags: ['famine'],
    weight: 2,
    choices: [
      g('Помочь крестьянам', { gold: -10, food: -6, morale: 14, prestige: 4 }, 'Семена и вода дошли до полей.'),
      b('Ничего не делать', { morale: -14, food: -8, prestige: -5 }, 'Крестьяне поминают короля недобрым словом.'),
      r('Поднять налоги', { gold: 12, morale: -8, food: -3 }, 'Казна полна, но ненависть растёт.'),
    ],
  },
  {
    id: 'war_neighbors',
    scene: 'war',
    speaker: 'Генерал Роланд',
    role: 'военачальник',
    texts: [
      'Сосед стягивает войска к границе. Готовы ли мы?',
      'Разведчики видят знамёна у границы. Враг провоцирует.',
      'Сосед требует спорные земли — иначе поход.',
    ],
    tags: ['war'],
    weight: 2,
    choices: [
      g('Укрепить оборону', { gold: -10, army: 16, prestige: 5 }, 'Лагеря полны, граница держится.'),
      b('Объявить войну', { army: -12, gold: -14, morale: -8, prestige: 3 }, 'Первая битва дорого стоила.'),
      r('Отправить послов', { gold: -6, prestige: 6, army: -2 }, 'Переговоры затянулись — враг не ушёл.'),
    ],
  },
  {
    id: 'bread_riot',
    scene: 'riot',
    speaker: 'Мэр города',
    role: 'чиновник',
    texts: [
      'Народ требует хлеба. Толпа на площади.',
      'Голодные ломятся к амбарам. Стража едва сдерживает.',
      'Пекари без муки. Город на грани бунта.',
    ],
    tags: ['riot', 'food'],
    weight: 2,
    choices: [
      g('Раздать зерно', { food: -16, morale: 20, prestige: 4 }, 'Толпа рассеялась, пекари работают.'),
      b('Разогнать силой', { morale: -18, army: -4, prestige: -6 }, 'Кровь на мостовой — вас проклинают.'),
      r('Собрать налоги на хлеб', { gold: 10, food: -5, morale: -6 }, 'Хлеб куплен, но не всем хватило.'),
    ],
  },
  {
    id: 'noble_taxes',
    scene: 'court',
    speaker: 'Граф Вильгельм',
    role: 'знать',
    texts: [
      'Дворяне жалуются на налоги и угрожают уехать.',
      'Знать требует снижения податей.',
      'Вассалы шепчут о заговоре против короны.',
    ],
    tags: ['nobles'],
    choices: [
      g('Смягчить дань', { gold: -8, morale: 8, prestige: 6 }, 'Знать клянётся в верности.'),
      b('Конфисковать именья', { gold: 14, morale: -12, prestige: -8 }, 'Мятеж знати гремит в залах.'),
      r('Поднять налоги', { gold: 14, morale: -6, prestige: -4 }, 'Казна растёт, двор шепчется.'),
    ],
  },
  {
    id: 'merchant_deal',
    scene: 'trade',
    speaker: 'Торговец Марко',
    role: 'купец',
    texts: [
      'Караван предлагает контракт — нужны вложения из казны.',
      'Купцы готовы открыть рынок при вашей поддержке.',
      'Торговый путь ожил — один контракт может принести золото.',
    ],
    tags: ['trade'],
    choices: [
      g('Заключить сделку', { gold: -10, prestige: 5 }, 'Караван вернулся с прибылью (+18 к казне).'),
      b('Отказать грубо', { prestige: -8, gold: -4 }, 'Купцы ушли к соседям.'),
      r('Обложить пошлиной', { gold: 8, morale: -4, prestige: -2 }, 'Торговля идёт, но медленнее.'),
    ],
  },
  {
    id: 'plague',
    scene: 'plague',
    speaker: 'Целительница Агата',
    role: 'лекарь',
    texts: [
      'В деревнях лихорадка. Нужны лекарства.',
      'Чума подбирается к столице.',
      'Больницы переполнены.',
    ],
    tags: ['health'],
    choices: [
      g('Финансировать лечение', { gold: -12, morale: 12, prestige: 5 }, 'Эпидемия отступает.'),
      b('Запереть больных', { morale: -16, prestige: -6, food: -4 }, 'Город в страхе и ярости.'),
      r('Карантин без трат', { food: -6, army: -3, prestige: 2 }, 'Чума ослабла, но гибнут сотни.'),
    ],
  },
  {
    id: 'bandits',
    scene: 'bandits',
    speaker: 'Капитан стражи',
    role: 'стража',
    texts: [
      'Разбойники грабят дороги. Караваны не едут.',
      'Шайки в лесах нападают на путников.',
      'Стража просит подкрепление у северного тракта.',
    ],
    tags: ['security'],
    choices: [
      g('Послать отряд', { gold: -8, army: -4, prestige: 8, morale: 6 }, 'Дороги снова безопасны.'),
      b('Заплатить выкуп', { gold: -14, prestige: -10, morale: -5 }, 'Разбойники обнаглели.'),
      r('Публичная казнь', { prestige: 4, morale: -6, army: 2 }, 'Устрашили одних, другие мстят.'),
    ],
  },
  {
    id: 'alliance',
    scene: 'diplomacy',
    speaker: 'Посол Альдрика',
    role: 'дипломат',
    texts: [
      'Север предлагает союз — мир, но ежегодная дань.',
      'Посол ждёт: союз или холодный отказ.',
      'Сосед предлагает оборону взамен на подать.',
    ],
    tags: ['diplomacy'],
    choices: [
      g('Принять союз', { gold: -8, prestige: 12, army: 4 }, 'Граница спокойна, престиж вырос.'),
      b('Оскорбить посла', { prestige: -14, army: -6, gold: -5 }, 'Север готовит поход.'),
      r('Отклонить, но дарить', { gold: -6, prestige: 2, morale: 3 }, 'Мир пока держится, дань не платите.'),
    ],
  },
  {
    id: 'harvest',
    scene: 'harvest',
    speaker: 'Канцлер Эдмунд',
    role: 'советник',
    texts: [
      'Урожай выше ожиданий. В амбары или на продажу?',
      'Жатва радует — зерно льётся в закрома.',
      'Избыток зерна: казна или запасы?',
    ],
    tags: ['food'],
    choices: [
      g('Запасти в амбарах', { food: 18, morale: 6 }, 'Закрома полны на зиму.'),
      b('Сжечь излишки', { food: -10, morale: -10, prestige: -5 }, 'Глупая трата — народ в шоке.'),
      r('Продать урожай', { gold: 14, food: -8, prestige: 2 }, 'Казна полна, запасы уменьшились.'),
    ],
  },
  {
    id: 'army_pay',
    scene: 'war',
    speaker: 'Генерал Роланд',
    role: 'военачальник',
    texts: [
      'Солдаты без жалованья два месяца. Угрожают дезертирством.',
      'Армия ропщет: пустые кошельки, полные казармы.',
      'Без золота легионы распадутся.',
    ],
    tags: ['military'],
    choices: [
      g('Выплатить из казны', { gold: -14, army: 10, morale: 8 }, 'Легионы снова верны.'),
      b('Игнорировать', { army: -16, morale: -10, prestige: -6 }, 'Дезертиры бегут на рассвете.'),
      r('Поход за данью', { army: -6, gold: 12, prestige: -4 }, 'Добыча есть, но потери и слава пострадали.'),
    ],
  },
  {
    id: 'church',
    scene: 'church',
    speaker: 'Верховный жрец',
    role: 'церковь',
    texts: [
      'Храм просит пожертвований. Народ смотрит на короля.',
      'Церковь угрожает проповедями против двора.',
      'Жрецы ждут щедрости короны.',
    ],
    tags: ['morale'],
    choices: [
      g('Щедрое подношение', { gold: -10, morale: 10, prestige: 6 }, 'Народ видит благочестие короля.'),
      b('Публичный отказ', { morale: -14, prestige: -8 }, 'Храмы пустеют, слухи о проклятии.'),
      r('Церковный налог', { gold: 10, morale: -5, prestige: 0 }, 'Казна полна, священники недовольны.'),
    ],
  },
  {
    id: 'flood',
    scene: 'famine',
    speaker: 'Мэр города',
    role: 'чиновник',
    texts: [
      'Разлив разрушил мельницы. Нужны деньги на восстановление.',
      'Вода смыло мосты и амбары.',
      'Наводнение оставило тысячи без крова.',
    ],
    tags: ['famine'],
    choices: [
      g('Восстановить город', { gold: -12, morale: 14, food: 4 }, 'Мельницы снова крутят жернова.'),
      b('Оставить без помощи', { morale: -16, food: -10, prestige: -5 }, 'Беженцы гибнут у ворот.'),
      r('Только продовольствие', { food: -12, morale: 8, gold: -4 }, 'Голод утих, мосты ещё в руинах.'),
    ],
  },
  {
    id: 'spy',
    scene: 'spy',
    speaker: 'Глава разведки',
    role: 'шпион',
    texts: [
      'Пойман шпион соседа. Казнить или использовать?',
      'Агент в темнице — жестокость или сделка?',
      'Шпион готов говорить за жизнь.',
    ],
    tags: ['diplomacy'],
    choices: [
      g('Использовать в переговорах', { prestige: 8, gold: 6, morale: 2 }, 'Враг потерял глаза и ноги.'),
      b('Казнить без суда', { prestige: -6, morale: -8, army: 2 }, 'Народ видел жестокость — страх и ненависть.'),
      r('Отпустить за выкуп', { gold: 8, prestige: -6 }, 'Казна полна, враг знает ваши слабости.'),
    ],
  },
  {
    id: 'mine',
    scene: 'mine',
    speaker: 'Мастер рудников',
    role: 'ремесленник',
    texts: [
      'В горах нашли серебро — нужны деньги на шахты.',
      'Рудокопы просят поддержки.',
      'Серебряная жила ждёт королевских вложений.',
    ],
    tags: ['gold'],
    choices: [
      g('Финансировать шахты', { gold: -12, prestige: 4 }, 'Шахты дают богатую жилу (+16 к казне).'),
      b('Забрать жилу силой', { gold: 6, morale: -12, prestige: -8 }, 'Рудокопы бунтуют под горой.'),
      r('Доля с добычи', { gold: 6, morale: -4, prestige: 2 }, 'Прибыль есть, но медленно.'),
    ],
  },
]

/** Спецэффекты с отложенным золотом (торговля, шахты) */
export function applySpecialGold(
  dilemmaId: string,
  quality: ChoiceQuality,
): number {
  if (dilemmaId === 'merchant_deal' && quality === 'good') return 18
  if (dilemmaId === 'mine' && quality === 'good') return 16
  return 0
}

export function toRuleChoices(
  templates: [RuleChoiceTemplate, RuleChoiceTemplate, RuleChoiceTemplate],
  dilemmaId: string,
): RuleChoice[] {
  return templates.map((t, i) => ({
    id: `${dilemmaId}-${t.quality}-${i}`,
    label: t.label,
    quality: t.quality,
    delta: { ...t.delta },
    outcome: t.outcome,
  }))
}
