<script setup lang="ts">
import type { GameOverReason } from '../types/game'

defineProps<{
  result: GameOverReason
}>()

defineEmits<{
  restart: []
}>()
</script>

<template>
  <section class="game-over">
    <h2>{{ result.title }}</h2>
    <p>{{ result.message }}</p>
    <button type="button" class="btn-primary" @click="$emit('restart')">
      Новое правление
    </button>
  </section>
</template>
