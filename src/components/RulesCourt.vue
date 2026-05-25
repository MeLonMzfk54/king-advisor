<script setup lang="ts">
import type { useRulesGame } from '../composables/useRulesGame'
import KingdomVisual from './KingdomVisual.vue'
import StatsPanel from './StatsPanel.vue'
import DilemmaCard from './DilemmaCard.vue'
import ChoicePanel from './ChoicePanel.vue'
import FeedbackBanner from './FeedbackBanner.vue'
import EventLog from './EventLog.vue'

defineProps<{
  game: ReturnType<typeof useRulesGame>
}>()
</script>

<template>
  <main class="throne-room">
    <aside class="left-col">
      <KingdomVisual
        :stats="game.stats.value"
        :scene="game.dilemma.value?.scene ?? 'court'"
      />
      <StatsPanel
        :stats="game.stats.value"
        :turn="game.turn.value"
        :turn-limit="game.turnLimit"
      />
    </aside>

    <section class="center">
      <DilemmaCard
        :dilemma="game.dilemma.value"
        :is-processing="game.isProcessing.value"
        mode="rules"
      />
      <FeedbackBanner :feedback="game.lastFeedback.value" />
      <ChoicePanel
        v-if="game.dilemma.value"
        :choices="game.dilemma.value.choices"
        :disabled="game.isProcessing.value"
        @choose="game.choose"
      />
    </section>

    <EventLog :entries="game.log.value" />
  </main>
</template>
