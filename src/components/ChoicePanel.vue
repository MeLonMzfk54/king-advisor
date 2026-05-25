<script setup lang="ts">
import type { RuleChoice } from '../types/game'
import { QUALITY_META } from '../game/visuals'
import { getChoicePreviews } from '../game/choicePreview'
import { applySpecialGold } from '../game/rulesCatalog'

defineProps<{
  choices: RuleChoice[]
  dilemmaId: string
  disabled: boolean
}>()

const emit = defineEmits<{
  choose: [choice: RuleChoice]
}>()

function previews(choice: RuleChoice, dilemmaId: string) {
  const extra = applySpecialGold(dilemmaId, choice.quality)
  return getChoicePreviews(choice.delta, extra || undefined)
}
</script>

<template>
  <div class="choice-panel">
    <p class="choice-panel-title">Свайпните мыслью — выберите приказ</p>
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
        <span class="choice-previews">
          <span
            v-for="p in previews(choice, dilemmaId)"
            :key="p.key"
            class="mini-preview"
            :class="p.tone"
          >
            {{ p.icon }}{{ p.value > 0 ? '+' : '' }}{{ p.value }}
          </span>
        </span>
      </button>
    </div>
  </div>
</template>
