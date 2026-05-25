<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  stability: number
  wisdomStreak: number
  blunderStreak: number
}>()

const barClass = computed(() => {
  if (props.stability >= 65) return 'high'
  if (props.stability >= 35) return 'mid'
  return 'low'
})
</script>

<template>
  <div class="crown-meter">
    <div class="crown-meter-head">
      <span>♔ Стабильность короны</span>
      <span class="crown-value">{{ stability }}</span>
    </div>
    <div class="crown-track">
      <div class="crown-fill" :class="barClass" :style="{ width: `${stability}%` }" />
    </div>
    <p v-if="wisdomStreak > 0" class="streak-hint good">
      Мудрых решений подряд: {{ wisdomStreak }} / 3
    </p>
    <p v-if="blunderStreak > 0" class="streak-hint bad">
      Опасных решений подряд: {{ blunderStreak }}
    </p>
  </div>
</template>
