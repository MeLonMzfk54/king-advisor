import { ref } from 'vue'
import type {
  GamePhase,
  KingdomStats,
  LogEntry,
  GameOverReason,
  RuleDilemma,
  RuleChoice,
  LastChoiceFeedback,
} from '../types/game'
import { INITIAL_STATS, TURN_LIMIT } from '../game/constants'
import { pickRuleDilemma, resolveRuleChoice } from '../game/rulesEngine'
import { checkGameOver, checkVictory } from '../game/state'
import { formatStatChanges, QUALITY_META } from '../game/visuals'

const RECENT_MEMORY = 6

let logId = 0

function nextLogId() {
  return `log-${++logId}`
}

export function useRulesGame() {
  const phase = ref<GamePhase>('start')
  const stats = ref<KingdomStats>({ ...INITIAL_STATS })
  const turn = ref(0)
  const dilemma = ref<RuleDilemma | null>(null)
  const log = ref<LogEntry[]>([])
  const isProcessing = ref(false)
  const gameOver = ref<GameOverReason | null>(null)
  const recentDilemmaIds = ref<string[]>([])
  const lastFeedback = ref<LastChoiceFeedback | null>(null)

  function pushLog(
    type: LogEntry['type'],
    text: string,
    speaker?: string,
    quality?: LogEntry['quality'],
  ) {
    log.value.unshift({
      id: nextLogId(),
      turn: turn.value,
      type,
      text,
      speaker,
      quality,
    })
  }

  function rememberDilemma(id: string) {
    recentDilemmaIds.value = [id, ...recentDilemmaIds.value.filter((x) => x !== id)].slice(
      0,
      RECENT_MEMORY,
    )
  }

  function presentDilemma() {
    dilemma.value = pickRuleDilemma(stats.value, recentDilemmaIds.value)
    rememberDilemma(dilemma.value.id)
    lastFeedback.value = null
    pushLog('dilemma', dilemma.value.text, dilemma.value.speaker)
  }

  function start() {
    stats.value = { ...INITIAL_STATS }
    turn.value = 1
    log.value = []
    gameOver.value = null
    recentDilemmaIds.value = []
    lastFeedback.value = null
    phase.value = 'playing'
    pushLog(
      'system',
      'Режим совета: три приказа — мудрый, опасный и спорный. Выберите один.',
    )
    presentDilemma()
  }

  function choose(choice: RuleChoice) {
    if (!dilemma.value || isProcessing.value || phase.value !== 'playing') return

    isProcessing.value = true
    const d = dilemma.value
    const meta = QUALITY_META[choice.quality]

    pushLog('command', choice.label, 'Король', choice.quality)

    const { stats: next, extraGold } = resolveRuleChoice(d, choice, stats.value)
    stats.value = next

    const changes = formatStatChanges(choice.delta)
    const bonus = extraGold ? `, казна +${extraGold}` : ''
    pushLog(
      'outcome',
      `${choice.outcome}${changes ? ` (${changes}${bonus})` : bonus ? ` (${bonus.trim()})` : ''}`,
      'Хроникёр',
      choice.quality,
    )

    lastFeedback.value = {
      quality: choice.quality,
      label: choice.label,
      headline: meta.label,
    }

    const defeat = checkGameOver(stats.value)
    if (defeat) {
      gameOver.value = defeat
      phase.value = 'gameover'
      isProcessing.value = false
      return
    }

    turn.value += 1
    const victory = checkVictory(stats.value, turn.value)
    if (victory) {
      gameOver.value = victory
      phase.value = 'gameover'
      isProcessing.value = false
      return
    }

    presentDilemma()
    isProcessing.value = false
  }

  return {
    phase,
    stats,
    turn,
    dilemma,
    log,
    isProcessing,
    gameOver,
    lastFeedback,
    start,
    choose,
    turnLimit: TURN_LIMIT,
  }
}
