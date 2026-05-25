<script setup lang="ts">
import { computed } from 'vue'
import { useGame } from './composables/useGame'
import StartScreen from './components/StartScreen.vue'
import RulesCourt from './components/RulesCourt.vue'
import AiCourt from './components/AiCourt.vue'
import GameOverScreen from './components/GameOverScreen.vue'

const g = useGame()

const activePhase = computed(() => {
  if (g.mode.value === 'rules') return g.rules.phase.value
  if (g.mode.value === 'ai') return g.ai.phase.value
  return 'start'
})

const activeGameOver = computed(() => {
  if (g.mode.value === 'rules') return g.rules.gameOver.value
  if (g.mode.value === 'ai') return g.ai.gameOver.value
  return null
})
</script>

<template>
  <div class="app">
    <header class="top-bar">
      <span class="crest">♔</span>
      <span class="title">Король и советник</span>
      <span v-if="g.mode.value === 'rules'" class="badge-mode">Совет</span>
      <span v-else-if="g.mode.value === 'ai'" class="badge-ai">ИИ-двор</span>
    </header>

    <StartScreen
      v-if="!g.mode.value || activePhase === 'start'"
      :ai-enabled="g.aiEnabled.value"
      @start-rules="g.startRules"
      @start-ai="g.startAi"
    />

    <GameOverScreen
      v-else-if="activePhase === 'gameover' && activeGameOver"
      :result="activeGameOver"
      @restart="g.restart"
      @menu="g.backToMenu"
    />

    <RulesCourt v-else-if="g.mode.value === 'rules'" :game="g.rules" />
    <AiCourt v-else-if="g.mode.value === 'ai'" :game="g.ai" />
  </div>
</template>
