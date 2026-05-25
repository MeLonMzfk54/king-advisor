<script setup lang="ts">
import type { useRulesGame } from '../composables/useRulesGame'
import KingdomVisual from './KingdomVisual.vue'
import StatsPanel from './StatsPanel.vue'
import CrownMeter from './CrownMeter.vue'
import DilemmaCard from './DilemmaCard.vue'
import ChoicePanel from './ChoicePanel.vue'
import OutcomeOverlay from './OutcomeOverlay.vue'
import EventLog from './EventLog.vue'

defineProps<{
  game: ReturnType<typeof useRulesGame>
}>()
</script>

<template>
  <main class="throne-room rules-layout">
    <aside class="left-col">
      <KingdomVisual
        :stats="game.stats.value"
        :scene="game.dilemma.value?.scene ?? 'court'"
      />
      <CrownMeter
        :stability="game.crownStability.value"
        :wisdom-streak="game.wisdomStreak.value"
        :blunder-streak="game.blunderStreak.value"
      />
      <StatsPanel
        :stats="game.stats.value"
        :turn="game.turn.value"
        :turn-limit="game.turnLimit"
        :pulse-key="game.turn.value"
      />
      <button
        type="button"
        class="sound-toggle"
        :class="{ off: !game.sound.enabled.value }"
        @click="game.sound.toggle()"
      >
        {{ game.sound.enabled.value ? '🔊 Звук' : '🔇 Без звука' }}
      </button>
    </aside>

    <section class="center rules-center">
      <DilemmaCard
        :dilemma="game.dilemma.value"
        :is-processing="game.isProcessing.value && !game.outcomeMoment.value"
        mode="rules"
        :card-key="game.cardKey.value"
        :is-follow-up="game.isFollowUp.value"
        :season-year="game.season.value.year"
        :season-name="game.season.value.season"
      />

      <OutcomeOverlay :moment="game.outcomeMoment.value" />

      <ChoicePanel
        v-if="game.dilemma.value && !game.outcomeMoment.value"
        :choices="game.dilemma.value.choices"
        :dilemma-id="game.dilemma.value.id"
        :disabled="game.isProcessing.value"
        @choose="game.choose"
      />
    </section>

    <EventLog :entries="game.log.value" class="rules-log" />
  </main>
</template>
