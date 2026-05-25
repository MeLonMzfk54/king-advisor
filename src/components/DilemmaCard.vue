<script setup lang="ts">
import type { AiTurn, RuleDilemma } from '../types/game'

defineProps<{
  dilemma: RuleDilemma | AiTurn | null
  isProcessing: boolean
  mode: 'rules' | 'ai'
}>()
</script>

<template>
  <article v-if="dilemma" class="dilemma-card">
    <header>
      <span class="speaker">{{ dilemma.speaker }}</span>
      <span class="role">{{ dilemma.role }}</span>
    </header>
    <p class="dilemma-text">
      {{ mode === 'ai' ? (dilemma as AiTurn).situation : (dilemma as RuleDilemma).text }}
    </p>
    <p v-if="isProcessing" class="processing">
      {{ mode === 'ai' ? 'ИИ творит следующую главу…' : 'Совет записывает указ…' }}
    </p>
  </article>
</template>
