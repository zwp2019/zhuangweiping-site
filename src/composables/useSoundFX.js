import { ref } from 'vue'

const soundEnabled = ref(false)
let audioCtx = null

function ensureContext() {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return null
    audioCtx = new Ctx()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function playTone({ freqStart, freqEnd, duration = 0.09, gainPeak = 0.045, type = 'sine' }) {
  if (!soundEnabled.value) return
  const ctx = ensureContext()
  if (!ctx) return

  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freqStart, now)
  if (freqEnd && freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration)
  }

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  osc.stop(now + duration + 0.02)
}

export function useSoundFX() {
  function toggleSound() {
    soundEnabled.value = !soundEnabled.value
    if (soundEnabled.value) {
      ensureContext()
      playTone({ freqStart: 520, freqEnd: 780, duration: 0.11, gainPeak: 0.05, type: 'triangle' })
    }
  }

  function playClick() {
    playTone({ freqStart: 640, freqEnd: 420, duration: 0.055, gainPeak: 0.035, type: 'sine' })
  }

  function playSwitch() {
    playTone({ freqStart: 440, freqEnd: 660, duration: 0.085, gainPeak: 0.04, type: 'triangle' })
  }

  function playRipple() {
    playTone({ freqStart: 320, freqEnd: 580, duration: 0.15, gainPeak: 0.038, type: 'sine' })
  }

  return {
    soundEnabled,
    toggleSound,
    playClick,
    playSwitch,
    playRipple
  }
}
