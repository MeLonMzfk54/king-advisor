<script setup lang="ts">
import { ref } from 'vue'
import { useSpeechRecognition } from '../composables/useSpeechRecognition'

const props = defineProps<{
  disabled: boolean
  placeholder?: string
}>()

const emit = defineEmits<{
  submit: [command: string]
}>()

const text = ref('')
const { isListening, isSupported, error, start, stop } = useSpeechRecognition()

function onSubmit() {
  if (!text.value.trim() || props.disabled) return
  emit('submit', text.value)
  text.value = ''
}

function toggleVoice() {
  if (isListening.value) {
    stop()
    return
  }
  start((transcript, isFinal) => {
    text.value = transcript
    if (isFinal && transcript.trim()) onSubmit()
  })
}
</script>

<template>
  <form class="command-input" @submit.prevent="onSubmit">
    <label for="command">Ваш приказ (своими словами)</label>
    <div class="input-row">
      <textarea
        id="command"
        v-model="text"
        rows="2"
        :placeholder="placeholder ?? 'Напишите или скажите приказ…'"
        :disabled="disabled"
      />
      <div class="actions">
        <button
          v-if="isSupported"
          type="button"
          class="btn-voice"
          :class="{ active: isListening }"
          :disabled="disabled"
          :title="isListening ? 'Остановить' : 'Говорить'"
          @click="toggleVoice"
        >
          {{ isListening ? '■' : '🎤' }}
        </button>
        <button type="submit" class="btn-primary" :disabled="disabled || !text.trim()">
          Отдать приказ
        </button>
      </div>
    </div>
    <p v-if="error" class="voice-error">{{ error }}</p>
    <p class="hint">Можно нажать быстрый приказ ниже — он всегда сработает.</p>
  </form>
</template>
