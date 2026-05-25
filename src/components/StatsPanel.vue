<script setup lang="ts">
import type { KingdomStats, ResourceKey } from '../types/game'

const props = defineProps<{
  stats: KingdomStats
  turn: number
  turnLimit: number
  pulseKey?: number
}>()

const rows: { key: ResourceKey; label: string; icon: string }[] = [
  { key: 'gold', label: 'Казна', icon: '◎' },
  { key: 'food', label: 'Запасы', icon: '◈' },
  { key: 'army', label: 'Армия', icon: '⚔' },
  { key: 'morale', label: 'Народ', icon: '♛' },
  { key: 'prestige', label: 'Престиж', icon: '✦' },
]

function barClass(value: number) {
  if (value < 25) return 'low'
  if (value > 70) return 'high'
  return 'mid'
}
</script>

<template>
  <aside class="stats-panel">
    <header>
      <span>Совет {{ turn }} / {{ turnLimit }}</span>
    </header>
    <div
      v-for="row in rows"
      :key="row.key"
      class="stat-row"
      :class="{ pulse: pulseKey }"
    >
      <div class="stat-label">
        <span class="icon">{{ row.icon }}</span>
        {{ row.label }}
      </div>
      <div class="bar-track">
        <div
          class="bar-fill"
          :class="barClass(props.stats[row.key])"
          :style="{ width: `${props.stats[row.key]}%` }"
        />
      </div>
      <span class="stat-value">{{ props.stats[row.key] }}</span>
    </div>
  </aside>
</template>
