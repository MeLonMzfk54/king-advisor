import type {
  GameOverReason,
  KingdomStats,
  SceneId,
  AiTurn,
} from '../types/game'
import { INITIAL_STATS, TURN_LIMIT } from '../game/constants'

const SCENES: SceneId[] = [
  'court',
  'famine',
  'war',
  'riot',
  'trade',
  'plague',
  'church',
  'diplomacy',
  'mine',
  'spy',
  'harvest',
  'bandits',
]

export interface AiHistoryEntry {
  turn: number
  situation: string
  command?: string
  outcome?: string
}

export interface AiTurnResult {
  outcome: string
  stats: KingdomStats
  kingdomNarrative: string
  nextTurn: AiTurn | null
  gameOver: GameOverReason | null
}

function getApiKey(): string | undefined {
  return import.meta.env.VITE_OPENAI_API_KEY?.trim() || undefined
}

export function isAiAvailable(): boolean {
  return Boolean(getApiKey())
}

function clampStats(raw: Partial<KingdomStats>): KingdomStats {
  const keys = ['gold', 'food', 'army', 'morale', 'prestige'] as const
  const result = { ...INITIAL_STATS }
  for (const k of keys) {
    const v = raw[k]
    if (typeof v === 'number') result[k] = Math.max(0, Math.min(100, Math.round(v)))
  }
  return result
}

function buildSystemPrompt(): string {
  return `Ты — движок игры «Король и советник». Ты полностью ведёшь партию.
Каждый ход придумывай НОВУЮ уникальную ситуацию (не повторяй сюжеты из истории).
Ответ строго JSON без markdown:
{
  "outcome": "что произошло после приказа (2-3 предложения)",
  "stats": { "gold":0-100, "food":0-100, "army":0-100, "morale":0-100, "prestige":0-100 },
  "kingdomNarrative": "кратко состояние королевства сейчас",
  "nextTurn": {
    "speaker": "имя NPC",
    "role": "должность",
    "situation": "текст дилеммы 2-4 предложения",
    "scene": "одно из: ${SCENES.join(', ')}"
  },
  "gameOver": null или { "title": "...", "message": "...", "victory": true/false }
}
Правила:
- stats меняются логично от приказа (обычно ±5–18 за ход)
- gameOver если народ/казна/армия на нуле или ход > ${TURN_LIMIT}: победа если среднее stats ≥ 45
- nextTurn = null если gameOver
- На первом ходе (без приказа) outcome = "Вы взошли на трон", stats = начальные 50/50/40/55/45
- Пиши по-русски, средневековый тон`
}

async function callAi(
  history: AiHistoryEntry[],
  stats: KingdomStats,
  turn: number,
  command?: string,
): Promise<AiTurnResult> {
  const key = getApiKey()
  if (!key) throw new Error('NO_API_KEY')

  const historyText = history
    .slice(0, 10)
    .map(
      (h) =>
        `[${h.turn}] ${h.situation}${h.command ? ` → Приказ: ${h.command}` : ''}${h.outcome ? ` → ${h.outcome}` : ''}`,
    )
    .join('\n')

  const userContent = command
    ? `Ход ${turn}. Текущие показатели: ${JSON.stringify(stats)}
История:\n${historyText || '—'}
Приказ короля: «${command}»
Сгенерируй outcome, обнови stats, придумай nextTurn (новая ситуация!).`
    : `Начало игры, ход 1. Создай первую ситуацию nextTurn. stats: ${JSON.stringify(stats)}`

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0.85,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: buildSystemPrompt() },
        { role: 'user', content: userContent },
      ],
    }),
  })

  if (!res.ok) throw new Error(`API ${res.status}`)

  const data = await res.json()
  const raw = JSON.parse(data.choices?.[0]?.message?.content ?? '{}') as {
    outcome?: string
    stats?: Partial<KingdomStats>
    kingdomNarrative?: string
    nextTurn?: {
      speaker?: string
      role?: string
      situation?: string
      scene?: string
    }
    gameOver?: GameOverReason | null
  }

  const scene = SCENES.includes(raw.nextTurn?.scene as SceneId)
    ? (raw.nextTurn!.scene as SceneId)
    : 'court'

  const nextTurn: AiTurn | null = raw.gameOver
    ? null
    : raw.nextTurn?.situation
      ? {
          speaker: raw.nextTurn.speaker ?? 'Советник',
          role: raw.nextTurn.role ?? 'при дворе',
          situation: raw.nextTurn.situation,
          scene,
          kingdomNarrative:
            raw.kingdomNarrative ?? 'Королевство ждёт вашего решения.',
        }
      : null

  return {
    outcome: raw.outcome ?? 'Двор исполнил ваш волюизъявление.',
    stats: clampStats(raw.stats ?? stats),
    kingdomNarrative:
      raw.kingdomNarrative ?? 'Королевство в ваших руках.',
    nextTurn,
    gameOver: raw.gameOver ?? null,
  }
}

export async function startAiGame(): Promise<AiTurnResult> {
  return callAi([], INITIAL_STATS, 1)
}

export async function processAiCommand(
  history: AiHistoryEntry[],
  stats: KingdomStats,
  turn: number,
  command: string,
): Promise<AiTurnResult> {
  return callAi(history, stats, turn, command)
}
