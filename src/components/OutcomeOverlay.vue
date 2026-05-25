<script setup lang="ts">
import { computed } from 'vue'
import type { OutcomeMoment } from '../types/game'
import { QUALITY_META } from '../game/visuals'
import { getChoicePreviews } from '../game/choicePreview'

const props = defineProps<{
  moment: OutcomeMoment | null
}>()

const meta = computed(() =>
  props.moment ? QUALITY_META[props.moment.quality] : null,
)

const previews = computed(() =>
  props.moment
    ? getChoicePreviews(props.moment.delta, props.moment.extraGold)
    : [],
)
</script>

<template>
  <Transition name="outcome-pop">
    <div v-if="moment && meta" class="outcome-overlay" :class="meta.class">
      <p class="outcome-type">
        <span class="outcome-icon">{{ meta.icon }}</span>
        {{ meta.label }}
      </p>
      <p class="outcome-text">{{ moment.outcome }}</p>
      <p class="outcome-quip">{{ moment.quip }}</p>
      <p v-if="moment.streakMessage" class="outcome-streak">{{ moment.streakMessage }}</p>
      <div v-if="previews.length" class="outcome-stats">
        <span
          v-for="p in previews"
          :key="p.key"
          class="preview-chip"
          :class="p.tone === 'up' ? 'up' : 'down'"
        >
          {{ p.icon }} {{ p.label }} {{ p.value > 0 ? '+' : '' }}{{ p.value }}
        </span>
      </div>
    </div>
  </Transition>
</template>
