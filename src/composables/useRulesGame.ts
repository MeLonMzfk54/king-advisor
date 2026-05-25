import { ref, computed } from 'vue'
import type {
  GamePhase,
  KingdomStats,
  LogEntry,
  GameOverReason,
  RuleDilemma,
  RuleChoice,
  OutcomeMoment,
} from '../types/game'
import { INITIAL_STATS, TURN_LIMIT } from '../game/constants'
import { pickRuleDilemma, resolveRuleChoice } from '../game/rulesEngine'
import { checkGameOver, checkVictory } from '../game/state'
import { formatStatChanges } from '../game/visuals'
import {
  getAdvisorQuip,
  getCrownStability,
  getSeasonLabel,
  STREAK_BAD_THRESHOLD,
  STREAK_GOOD_THRESHOLD,
} from '../game/rulesMeta'
import { buildFollowUpDilemma, getFollowUpId } from '../game/rulesFollowups'
import { applyDelta } from '../game/stats'
import { useSound } from './useSound'

const RECENT_MEMORY = 6
const OUTCOME_MS = 1700

let logId = 0

function nextLogId() {
  return `log-${++logId}`
}

function wait(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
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
  const outcomeMoment = ref<OutcomeMoment | null>(null)
  const pendingFollowUpId = ref<string | null>(null)
  const wisdomStreak = ref(0)
  const blunderStreak = ref(0)
  const cardKey = ref(0)

  const sound = useSound()

  const season = computed(() => getSeasonLabel(turn.value || 1))
  const crownStability = computed(() =>
    getCrownStability(stats.value, wisdomStreak.value, blunderStreak.value),
  )
  const isFollowUp = computed(() => dilemma.value?.isFollowUp ?? false)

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
    if (pendingFollowUpId.value) {
      const follow = buildFollowUpDilemma(pendingFollowUpId.value)
      pendingFollowUpId.value = null
      if (follow) {
        dilemma.value = { ...follow, isFollowUp: true }
        rememberDilemma(dilemma.value.id)
        cardKey.value += 1
        sound.play('followup')
        pushLog('system', '⚑ Продолжение истории — последствия прошлого совета.')
        pushLog('dilemma', dilemma.value.text, dilemma.value.speaker)
        return
      }
    }

    dilemma.value = pickRuleDilemma(stats.value, recentDilemmaIds.value, {
      crisisBias: blunderStreak.value >= STREAK_BAD_THRESHOLD,
    })
    rememberDilemma(dilemma.value.id)
    cardKey.value += 1
    sound.play('card')
    pushLog('dilemma', dilemma.value.text, dilemma.value.speaker)
  }

  function start() {
    sound.prime()
    stats.value = { ...INITIAL_STATS }
    turn.value = 1
    log.value = []
    gameOver.value = null
    recentDilemmaIds.value = []
    outcomeMoment.value = null
    pendingFollowUpId.value = null
    wisdomStreak.value = 0
    blunderStreak.value = 0
    phase.value = 'playing'
    pushLog(
      'system',
      'Как в Reigns: смотрите на стрелки последствий, держите корону в равновесии. Серия мудрых решений даёт бонус.',
    )
    presentDilemma()
  }

  async function choose(choice: RuleChoice) {
    if (!dilemma.value || isProcessing.value || phase.value !== 'playing') return

    isProcessing.value = true
    const d = dilemma.value

    if (choice.quality === 'good') {
      wisdomStreak.value += 1
      blunderStreak.value = 0
      sound.play('good')
    } else if (choice.quality === 'bad') {
      blunderStreak.value += 1
      wisdomStreak.value = 0
      sound.play('bad')
    } else {
      wisdomStreak.value = Math.max(0, wisdomStreak.value - 1)
      sound.play('risky')
    }

    pushLog('command', choice.label, 'Король', choice.quality)

    let { stats: next, extraGold } = resolveRuleChoice(d, choice, stats.value)
    let streakMessage: string | undefined

    if (wisdomStreak.value >= STREAK_GOOD_THRESHOLD) {
      next = applyDelta(next, { morale: 4, prestige: 3 })
      streakMessage = `Серия мудрых решений (${STREAK_GOOD_THRESHOLD})! Народ ликует.`
      wisdomStreak.value = 0
      sound.play('streak')
      pushLog('system', streakMessage)
    }

    stats.value = next

    const followId = getFollowUpId(d.id, choice.quality)
    if (followId) pendingFollowUpId.value = followId

    const changes = formatStatChanges(choice.delta)
    const bonus = extraGold ? `, казна +${extraGold}` : ''
    pushLog(
      'outcome',
      `${choice.outcome}${changes ? ` (${changes}${bonus})` : bonus ? ` (${bonus.trim()})` : ''}`,
      'Хроникёр',
      choice.quality,
    )

    outcomeMoment.value = {
      quality: choice.quality,
      label: choice.label,
      outcome: choice.outcome,
      delta: choice.delta,
      extraGold,
      quip: getAdvisorQuip(choice.quality),
      streakMessage,
    }

    await wait(OUTCOME_MS)
    outcomeMoment.value = null

    const defeat = checkGameOver(stats.value)
    if (defeat) {
      gameOver.value = defeat
      phase.value = 'gameover'
      sound.play('defeat')
      isProcessing.value = false
      return
    }

    turn.value += 1
    const victory = checkVictory(stats.value, turn.value)
    if (victory) {
      gameOver.value = victory
      phase.value = 'gameover'
      sound.play(victory.victory ? 'victory' : 'defeat')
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
    outcomeMoment,
    wisdomStreak,
    blunderStreak,
    crownStability,
    season,
    isFollowUp,
    cardKey,
    sound,
    start,
    choose,
    turnLimit: TURN_LIMIT,
  }
}
