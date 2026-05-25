import { ref } from 'vue'

const STORAGE_KEY = 'king-advisor-sound'

let audioCtx: AudioContext | null = null

function loadEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

function ensureCtx(): AudioContext | null {
  try {
    if (!audioCtx) audioCtx = new AudioContext()
    if (audioCtx.state === 'suspended') void audioCtx.resume()
    return audioCtx
  } catch {
    return null
  }
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.07,
  delay = 0,
) {
  const ctx = ensureCtx()
  if (!ctx) return
  const t0 = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  gain.gain.setValueAtTime(volume, t0)
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.02)
}

export type SoundId =
  | 'card'
  | 'good'
  | 'bad'
  | 'risky'
  | 'streak'
  | 'followup'
  | 'defeat'
  | 'victory'

export function useSound() {
  const enabled = ref(loadEnabled())

  function toggle() {
    enabled.value = !enabled.value
    try {
      localStorage.setItem(STORAGE_KEY, enabled.value ? 'on' : 'off')
    } catch {
      /* ignore */
    }
    if (enabled.value) ensureCtx()
  }

  function play(id: SoundId) {
    if (!enabled.value) return
    switch (id) {
      case 'card':
        tone(280, 0.06, 'triangle', 0.05)
        tone(420, 0.05, 'sine', 0.04, 0.05)
        break
      case 'good':
        tone(392, 0.12, 'sine', 0.08)
        tone(523, 0.14, 'sine', 0.07, 0.1)
        tone(659, 0.16, 'sine', 0.06, 0.2)
        break
      case 'bad':
        tone(180, 0.2, 'sawtooth', 0.06)
        tone(120, 0.25, 'square', 0.04, 0.08)
        break
      case 'risky':
        tone(330, 0.1, 'triangle', 0.06)
        tone(277, 0.12, 'triangle', 0.05, 0.09)
        break
      case 'streak':
        tone(523, 0.1, 'sine', 0.07)
        tone(784, 0.15, 'sine', 0.08, 0.08)
        tone(1047, 0.2, 'sine', 0.06, 0.18)
        break
      case 'followup':
        tone(220, 0.08, 'sine', 0.06)
        tone(330, 0.1, 'sine', 0.05, 0.07)
        break
      case 'defeat':
        tone(196, 0.35, 'sawtooth', 0.07)
        tone(147, 0.4, 'sine', 0.05, 0.15)
        break
      case 'victory':
        tone(440, 0.12, 'sine', 0.07)
        tone(554, 0.12, 'sine', 0.07, 0.1)
        tone(659, 0.2, 'sine', 0.08, 0.2)
        break
    }
  }

  function prime() {
    ensureCtx()
  }

  return { enabled, toggle, play, prime }
}
