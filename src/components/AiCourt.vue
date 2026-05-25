<script setup lang="ts">
import type { useAiGame } from '../composables/useAiGame'
import KingdomVisual from './KingdomVisual.vue'
import StatsPanel from './StatsPanel.vue'
import DilemmaCard from './DilemmaCard.vue'
import CommandInput from './CommandInput.vue'
import EventLog from './EventLog.vue'

defineProps<{
  game: ReturnType<typeof useAiGame>
}>()
</script>

<template>
  <main class="throne-room">
    <aside class="left-col">
      <KingdomVisual
        :stats="game.stats.value"
        :scene="game.currentTurn.value?.scene ?? 'court'"
        :narrative="game.currentTurn.value?.kingdomNarrative"
      />
      <StatsPanel
        :stats="game.stats.value"
        :turn="game.turn.value"
        :turn-limit="game.turnLimit"
      />
    </aside>

    <section class="center">
      <p class="ai-mode-note">Живой двор — каждая ситуация придумана ИИ. Отвечайте своими словами.</p>
      <DilemmaCard
        :dilemma="game.currentTurn.value"
        :is-processing="game.isProcessing.value"
        mode="ai"
      />
      <CommandInput
        :disabled="game.isProcessing.value"
        placeholder="Ваш приказ королю…"
        @submit="game.submitCommand"
      />
      <p v-if="game.aiError.value" class="ai-error">{{ game.aiError.value }}</p>
    </section>

    <EventLog :entries="game.log.value" />
  </main>
</template>
