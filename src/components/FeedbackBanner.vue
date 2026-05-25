<script setup lang="ts">
import type { LastChoiceFeedback } from '../types/game'
import { QUALITY_META } from '../game/visuals'

defineProps<{
  feedback: LastChoiceFeedback | null
}>()
</script>

<template>
  <p v-if="feedback" class="feedback-banner" :class="QUALITY_META[feedback.quality].class">
    <span class="fb-icon">{{ QUALITY_META[feedback.quality].icon }}</span>
    <strong>{{ feedback.headline }}</strong>
    — {{ feedback.label }}
  </p>
</template>
