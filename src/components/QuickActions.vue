<script setup lang="ts">
import type { DilemmaOption, GameAction } from '../types/game'

defineProps<{
  options: DilemmaOption[]
  disabled: boolean
}>()

const emit = defineEmits<{
  select: [action: GameAction, example: string]
}>()
</script>

<template>
  <div class="quick-actions">
    <p class="quick-label">Быстрый приказ</p>
    <div class="chips">
      <button
        v-for="opt in options"
        :key="opt.action"
        type="button"
        class="chip"
        :disabled="disabled"
        :title="opt.example"
        @click="emit('select', opt.action, opt.example)"
      >
        {{ opt.label }}
      </button>
    </div>
  </div>
</template>
