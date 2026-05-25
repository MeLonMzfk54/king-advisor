import { ref, computed } from 'vue'
import type { GameMode } from '../types/game'
import { isAiAvailable } from '../ai/aiGameService'
import { useRulesGame } from './useRulesGame'
import { useAiGame } from './useAiGame'

export function useGame() {
  const mode = ref<GameMode | null>(null)
  const rules = useRulesGame()
  const ai = useAiGame()

  const aiEnabled = computed(() => isAiAvailable())

  function startRules() {
    mode.value = 'rules'
    rules.start()
  }

  async function startAi() {
    mode.value = 'ai'
    await ai.start()
    if (ai.phase.value === 'start') mode.value = null
  }

  function restart() {
    if (mode.value === 'ai') ai.start()
    else rules.start()
  }

  function backToMenu() {
    mode.value = null
    rules.phase.value = 'start'
    ai.phase.value = 'start'
  }

  return {
    mode,
    aiEnabled,
    rules,
    ai,
    startRules,
    startAi,
    restart,
    backToMenu,
    turnLimit: rules.turnLimit,
  }
}
