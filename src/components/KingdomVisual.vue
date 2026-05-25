<script setup lang="ts">
import { computed } from 'vue'
import type { KingdomStats, SceneId } from '../types/game'
import { getKingdomMood, MOOD_META, SCENE_META } from '../game/visuals'

const props = defineProps<{
  stats: KingdomStats
  scene: SceneId
  narrative?: string
}>()

const mood = computed(() => getKingdomMood(props.stats))
const moodMeta = computed(() => MOOD_META[mood.value])
const sceneMeta = computed(() => SCENE_META[props.scene])
</script>

<template>
  <div class="kingdom-visual" :class="[moodMeta.class, sceneMeta.class]">
    <div class="sky" />
    <div class="landscape">
      <span class="scene-symbol">{{ sceneMeta.symbol }}</span>
      <div class="castle">♔</div>
    </div>
    <div class="mood-badge">
      <span class="mood-title">{{ moodMeta.title }}</span>
      <span class="mood-desc">{{ narrative || moodMeta.description }}</span>
    </div>
    <div class="scene-badge">{{ sceneMeta.title }}</div>
  </div>
</template>
