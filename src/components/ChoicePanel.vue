<script setup lang="ts">
import type { RuleChoice } from '../types/game'
import { QUALITY_META } from '../game/visuals'

defineProps<{
  choices: RuleChoice[]
  disabled: boolean
}>()

const emit = defineEmits<{
  choose: [choice: RuleChoice]
}>()
</script>

<template>
  <div class="choice-panel">
    <p class="choice-panel-title">Ваш приказ — выберите один</p>
    <div class="choice-grid">
      <button
        v-for="choice in choices"
        :key="choice.id"
        type="button"
        class="choice-btn"
        :class="QUALITY_META[choice.quality].class"
        :disabled="disabled"
        @click="emit('choose', choice)"
      >
        <span class="choice-icon">{{ QUALITY_META[choice.quality].icon }}</span>
        <span class="choice-quality">{{ QUALITY_META[choice.quality].label }}</span>
        <span class="choice-label">{{ choice.label }}</span>
      </button>
    </div>
    <p class="choice-legend">
      <span class="legend-good">✓ мудрый</span>
      <span class="legend-risky">⚖ спорный</span>
      <span class="legend-bad">✗ опасный</span>
      — порядок меняется каждый совет
    </p>
  </div>
</template>
