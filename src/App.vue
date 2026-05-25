<script setup lang="ts">
import { useGame } from './composables/useGame'
import StartScreen from './components/StartScreen.vue'
import StatsPanel from './components/StatsPanel.vue'
import DilemmaCard from './components/DilemmaCard.vue'
import CommandInput from './components/CommandInput.vue'
import QuickActions from './components/QuickActions.vue'
import ClarificationPanel from './components/ClarificationPanel.vue'
import EventLog from './components/EventLog.vue'
import GameOverScreen from './components/GameOverScreen.vue'

const game = useGame()
</script>

<template>
  <div class="app">
    <header class="top-bar">
      <span class="crest">♔</span>
      <span class="title">Король и советник</span>
      <span v-if="game.aiEnabled.value" class="badge-ai">ИИ</span>
    </header>

    <StartScreen
      v-if="game.phase.value === 'start'"
      :ai-enabled="game.aiEnabled.value"
      @start="game.startGame"
    />

    <GameOverScreen
      v-else-if="game.phase.value === 'gameover' && game.gameOver.value"
      :result="game.gameOver.value"
      @restart="game.startGame"
    />

    <main v-else class="throne-room">
      <StatsPanel
        :stats="game.stats.value"
        :turn="game.turn.value"
        :turn-limit="game.turnLimit"
      />

      <section class="center">
        <DilemmaCard
          :dilemma="game.dilemma.value"
          :is-processing="game.isProcessing.value"
        />

        <ClarificationPanel
          v-if="game.clarification.value?.alternatives?.length"
          :alternatives="game.clarification.value.alternatives"
          :disabled="game.isProcessing.value"
          @confirm="game.confirmClarification"
          @dismiss="game.dismissClarification"
        />

        <QuickActions
          v-else
          :options="game.currentOptions.value"
          :disabled="game.isProcessing.value"
          @select="game.chooseQuickAction"
        />

        <p v-if="game.lastParsedAction.value && !game.clarification.value" class="last-action">
          Последний приказ:
          <strong>{{ game.lastParsedAction.value }}</strong>
          <span v-if="game.lastSource.value" class="source">
            ({{
              game.lastSource.value === 'ai'
                ? 'ИИ'
                : game.lastSource.value === 'quick'
                  ? 'выбор'
                  : 'разбор'
            }})
          </span>
        </p>

        <CommandInput
          :disabled="game.isProcessing.value"
          :placeholder="
            game.dilemma.value?.options[0]
              ? `Например: ${game.dilemma.value.options[0].example}`
              : undefined
          "
          @submit="game.submitCommand"
        />
      </section>

      <EventLog :entries="game.log.value" />
    </main>
  </div>
</template>
