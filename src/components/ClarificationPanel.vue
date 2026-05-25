<script setup lang="ts">
import type { GameAction, ParsedAlternative } from '../types/game'

defineProps<{
  alternatives: ParsedAlternative[]
  disabled: boolean
}>()

const emit = defineEmits<{
  confirm: [action: GameAction]
  dismiss: []
}>()
</script>

<template>
  <aside class="clarification">
    <p class="clarification-title">Советники просят уточнить приказ</p>
    <p class="clarification-hint">Выберите, что вы имели в виду:</p>
    <div class="clarification-options">
      <button
        v-for="alt in alternatives"
        :key="alt.action"
        type="button"
        class="btn-clarify"
        :disabled="disabled"
        @click="emit('confirm', alt.action)"
      >
        {{ alt.label }}
      </button>
    </div>
    <button type="button" class="btn-dismiss" :disabled="disabled" @click="emit('dismiss')">
      Переформулировать
    </button>
  </aside>
</template>
