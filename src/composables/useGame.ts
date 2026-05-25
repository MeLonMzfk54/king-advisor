import { ref, computed } from 'vue'
import type {
  Dilemma,
  GameAction,
  GamePhase,
  KingdomStats,
  LogEntry,
  GameOverReason,
  ParsedDecision,
} from '../types/game'
import { INITIAL_STATS, TURN_LIMIT, ACTION_LABELS } from '../game/constants'
import { pickDilemma } from '../game/dilemmas'
import { applyDelta, computeEffects, describeOutcome } from '../game/effects'
import { checkGameOver, checkVictory } from '../game/state'
import { parseDecision, isAiAvailable } from '../services/aiParser'
import { parseQuickAction } from '../services/decisionParser'

let logId = 0

function nextLogId() {
  return `log-${++logId}`
}

export function useGame() {
  const phase = ref<GamePhase>('start')
  const stats = ref<KingdomStats>({ ...INITIAL_STATS })
  const turn = ref(0)
  const dilemma = ref<Dilemma | null>(null)
  const log = ref<LogEntry[]>([])
  const isProcessing = ref(false)
  const lastParsedAction = ref<string | null>(null)
  const lastSource = ref<ParsedDecision['source'] | null>(null)
  const gameOver = ref<GameOverReason | null>(null)
  const recentDilemmaIds = ref<string[]>([])
  const clarification = ref<ParsedDecision | null>(null)
  const lastCommand = ref('')

  const aiEnabled = computed(() => isAiAvailable())

  const currentOptions = computed(() => dilemma.value?.options ?? [])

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

  function rememberDilemma(id: string) {
    recentDilemmaIds.value = [id, ...recentDilemmaIds.value.filter((x) => x !== id)].slice(0, 6)
  }

  function presentDilemma() {
    dilemma.value = pickDilemma(stats.value, recentDilemmaIds.value)
    rememberDilemma(dilemma.value.id)
    clarification.value = null
    pushLog('dilemma', dilemma.value.text, dilemma.value.speaker)
  }

  function startGame() {
    stats.value = { ...INITIAL_STATS }
    turn.value = 1
    log.value = []
    gameOver.value = null
    lastParsedAction.value = null
    lastSource.value = null
    recentDilemmaIds.value = []
    clarification.value = null
    lastCommand.value = ''
    phase.value = 'playing'
    pushLog('system', 'Вы взошли на трон. Можно говорить своими словами или нажать подсказку внизу.')
    presentDilemma()
  }

  function applyParsed(parsed: ParsedDecision, commandLabel?: string) {
    if (!dilemma.value) return

    lastParsedAction.value = ACTION_LABELS[parsed.action] ?? parsed.action
    lastSource.value = parsed.source

    const delta = computeEffects(parsed.action, dilemma.value)
    stats.value = applyDelta(stats.value, delta)
    const outcome = describeOutcome(parsed.action, delta, dilemma.value)
    const note =
      parsed.source === 'ai'
        ? ' (ИИ)'
        : parsed.source === 'quick'
          ? ''
          : parsed.confidence < 0.55
            ? ' (догадка совета)'
            : ''

    pushLog(
      'outcome',
      `${parsed.summary}${note}. ${outcome}`,
      'Хроникёр',
    )

    if (commandLabel) {
      pushLog('command', commandLabel, 'Король')
    }

    clarification.value = null
  }

  function advanceTurn() {
    const defeat = checkGameOver(stats.value)
    if (defeat) {
      gameOver.value = defeat
      phase.value = 'gameover'
      return false
    }

    turn.value += 1
    const victory = checkVictory(stats.value, turn.value)
    if (victory) {
      gameOver.value = victory
      phase.value = 'gameover'
      return false
    }

    presentDilemma()
    return true
  }

  async function resolveDecision(parsed: ParsedDecision, commandText?: string) {
    if (!dilemma.value) return

    if (parsed.needsClarification || parsed.action === 'unknown') {
      clarification.value = {
        ...parsed,
        alternatives:
          parsed.alternatives ??
          dilemma.value.options.map((o) => ({
            action: o.action,
            label: o.label,
            score: 0,
          })),
      }
      pushLog(
        'system',
        'Совет не уверен в приказе. Уточните кнопкой ниже или переформулируйте.',
      )
      return
    }

    applyParsed(parsed, commandText)
    advanceTurn()
  }

  async function submitCommand(command: string) {
    if (!dilemma.value || isProcessing.value || phase.value !== 'playing') return

    const trimmed = command.trim()
    if (!trimmed) return

    isProcessing.value = true
    lastCommand.value = trimmed
    if (!clarification.value) {
      pushLog('command', trimmed, 'Король')
    }

    try {
      const parsed = await parseDecision(trimmed, dilemma.value)
      await resolveDecision(parsed)
    } finally {
      isProcessing.value = false
    }
  }

  async function chooseQuickAction(action: GameAction, example?: string) {
    if (!dilemma.value || isProcessing.value) return
    isProcessing.value = true
    const parsed = parseQuickAction(action, dilemma.value)
    const label = example ?? parsed.summary
    try {
      await resolveDecision(parsed, label)
    } finally {
      isProcessing.value = false
    }
  }

  async function confirmClarification(action: GameAction) {
    if (!dilemma.value || isProcessing.value) return
    isProcessing.value = true
    const parsed = parseQuickAction(action, dilemma.value)
    try {
      applyParsed(parsed, lastCommand.value || parsed.summary)
      advanceTurn()
    } finally {
      isProcessing.value = false
    }
  }

  function dismissClarification() {
    clarification.value = null
  }

  return {
    phase,
    stats,
    turn,
    dilemma,
    log,
    isProcessing,
    lastParsedAction,
    lastSource,
    gameOver,
    aiEnabled,
    clarification,
    currentOptions,
    startGame,
    submitCommand,
    chooseQuickAction,
    confirmClarification,
    dismissClarification,
    turnLimit: TURN_LIMIT,
  }
}
