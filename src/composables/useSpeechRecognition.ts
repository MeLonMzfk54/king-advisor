import { ref, onUnmounted } from 'vue'

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string
  continuous: boolean
  interimResults: boolean
  start(): void
  stop(): void
  onresult: ((ev: SpeechRecognitionEvent) => void) | null
  onerror: ((ev: { error: string }) => void) | null
  onend: (() => void) | null
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionInstance
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance
  }
}

export function useSpeechRecognition() {
  const isListening = ref(false)
  const isSupported = ref(false)
  const error = ref<string | null>(null)

  let recognition: SpeechRecognitionInstance | null = null

  const SpeechCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : undefined

  if (SpeechCtor) {
    isSupported.value = true
    recognition = new SpeechCtor()
    recognition.lang = 'ru-RU'
    recognition.continuous = false
    recognition.interimResults = true
  }

  function start(onTranscript: (text: string, isFinal: boolean) => void) {
    if (!recognition) {
      error.value = 'Голосовой ввод не поддерживается в этом браузере'
      return
    }
    error.value = null
    isListening.value = true

    recognition.onresult = (ev) => {
      const result = ev.results[ev.results.length - 1]
      if (!result) return
      onTranscript(result[0]?.transcript ?? '', result.isFinal)
    }

    recognition.onerror = (ev) => {
      error.value =
        ev.error === 'not-allowed'
          ? 'Разрешите доступ к микрофону'
          : `Ошибка распознавания: ${ev.error}`
      isListening.value = false
    }

    recognition.onend = () => {
      isListening.value = false
    }

    recognition.start()
  }

  function stop() {
    recognition?.stop()
    isListening.value = false
  }

  onUnmounted(() => stop())

  return { isListening, isSupported, error, start, stop }
}
