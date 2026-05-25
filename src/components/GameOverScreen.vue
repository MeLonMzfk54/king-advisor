<script setup lang="ts">
import type { GameOverReason } from '../types/game'

defineProps<{
  result: GameOverReason
}>()

defineEmits<{
  restart: []
  menu: []
}>()
</script>

<template>
  <section class="game-over" :class="{ victory: result.victory }">
    <h2>{{ result.title }}</h2>
    <p>{{ result.message }}</p>
    <div class="game-over-actions">
      <button type="button" class="btn-primary" @click="$emit('restart')">
        Играть снова
      </button>
      <button type="button" class="btn-secondary" @click="$emit('menu')">
        Выбор режима
      </button>
    </div>
  </section>
</template>
