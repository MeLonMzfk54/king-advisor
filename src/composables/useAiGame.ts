import { ref } from 'vue'
import type {
  AiTurn,
  GamePhase,
  KingdomStats,
  LogEntry,
  GameOverReason,
} from '../types/game'
import { INITIAL_STATS, TURN_LIMIT } from '../game/constants'
import {
  isAiAvailable,
  processAiCommand,
  startAiGame,
  type AiHistoryEntry,
} from '../ai/aiGameService'

let logId = 0

function nextLogId() {
  return `log-${++logId}`
}

export function useAiGame() {
  const phase = ref<GamePhase>('start')
  const stats = ref<KingdomStats>({ ...INITIAL_STATS })
  const turn = ref(0)
  const currentTurn = ref<AiTurn | null>(null)
  const log = ref<LogEntry[]>([])
  const isProcessing = ref(false)
  const gameOver = ref<GameOverReason | null>(null)
  const history = ref<AiHistoryEntry[]>([])
  const aiError = ref<string | null>(null)

  function pushLog(
    type: LogEntry['type'],
    text: string,
    speaker?: string,
  ) {
    log.value.unshift({
      id: nextLogId(),
      turn: turn.value,
      type,
      text,
      speaker,
    })
  }

  function applyNextTurn(result: {
    outcome: string
    stats: KingdomStats
    kingdomNarrative: string
    nextTurn: AiTurn | null
    gameOver: GameOverReason | null
  }) {
    stats.value = result.stats

    if (result.gameOver) {
      gameOver.value = result.gameOver
      phase.value = 'gameover'
      currentTurn.value = null
      return
    }

    if (result.nextTurn) {
      currentTurn.value = {
        ...result.nextTurn,
        kingdomNarrative: result.kingdomNarrative,
      }
      pushLog('dilemma', result.nextTurn.situation, result.nextTurn.speaker)
      history.value.unshift({
        turn: turn.value,
        situation: result.nextTurn.situation,
      })
    }
  }

  async function start() {
    if (!isAiAvailable()) {
      aiError.value = 'Добавьте VITE_OPENAI_API_KEY в .env'
      return
    }

    stats.value = { ...INITIAL_STATS }
    turn.value = 1
    log.value = []
    history.value = []
    gameOver.value = null
    aiError.value = null
    phase.value = 'playing'
    isProcessing.value = true

    pushLog('system', 'Режим живого двора: ИИ придумывает каждую ситуацию. Говорите или пишите свободно.')

    try {
      const result = await startAiGame()
      pushLog('outcome', result.outcome, 'Хроникёр')
      stats.value = result.stats
      applyNextTurn(result)
    } catch {
      aiError.value = 'Не удалось связаться с ИИ. Проверьте ключ и сеть.'
      phase.value = 'start'
    } finally {
      isProcessing.value = false
    }
  }

  async function submitCommand(command: string) {
    if (!currentTurn.value || isProcessing.value || phase.value !== 'playing') return

    const trimmed = command.trim()
    if (!trimmed) return

    isProcessing.value = true
    pushLog('command', trimmed, 'Король')

    if (history.value[0]) {
      history.value[0].command = trimmed
    }

    try {
      const result = await processAiCommand(
        history.value,
        stats.value,
        turn.value,
        trimmed,
      )

      if (history.value[0]) {
        history.value[0].outcome = result.outcome
      }

      pushLog('outcome', result.outcome, 'Хроникёр')
      turn.value += 1
      applyNextTurn(result)
    } catch {
      pushLog('system', 'ИИ не ответил. Повторите приказ.')
      aiError.value = 'Ошибка запроса к ИИ'
    } finally {
      isProcessing.value = false
    }
  }

  return {
    phase,
    stats,
    turn,
    currentTurn,
    log,
    isProcessing,
    gameOver,
    aiError,
    start,
    submitCommand,
    turnLimit: TURN_LIMIT,
    isAiAvailable,
  }
}
