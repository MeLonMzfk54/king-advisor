<script setup lang="ts">
import type { Dilemma } from '../types/game'

defineProps<{
  dilemma: Dilemma | null
  isProcessing: boolean
}>()
</script>

<template>
  <article v-if="dilemma" class="dilemma-card">
    <header>
      <span class="speaker">{{ dilemma.speaker }}</span>
      <span class="role">{{ dilemma.role }}</span>
    </header>
    <p class="dilemma-text">{{ dilemma.text }}</p>
    <ul class="option-hints">
      <li v-for="opt in dilemma.options" :key="opt.action">
        <span class="hint-label">{{ opt.label }}</span>
        <span class="hint-example">«{{ opt.example }}»</span>
      </li>
    </ul>
    <p v-if="isProcessing" class="processing">Совет обсуждает ваш приказ…</p>
  </article>
</template>
