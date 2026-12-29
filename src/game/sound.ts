let audioCtx: AudioContext | null = null

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioContextCtor) return null
    audioCtx = new AudioContextCtor()
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume()
  }
  return audioCtx
}

export function playClickSound(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  const pitch = 190 + Math.random() * 75
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(pitch, now)
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.42, now + 0.055)

  gain.gain.setValueAtTime(0.11, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.065)
}

export function playBuySound(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime

  const notes = [523.25, 659.25]
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now + idx * 0.045)
    gain.gain.setValueAtTime(0.0001, now + idx * 0.045)
    gain.gain.linearRampToValueAtTime(0.09, now + idx * 0.045 + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.14)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now + idx * 0.045)
    osc.stop(now + idx * 0.045 + 0.16)
  })
}

export function playSellSound(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = 'triangle'
  osc.frequency.setValueAtTime(360, now)
  osc.frequency.exponentialRampToValueAtTime(210, now + 0.11)

  gain.gain.setValueAtTime(0.08, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.13)
}

export function playAchievementSound(): void {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime

  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((freq, idx) => {
    const start = now + idx * 0.065
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, start)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.linearRampToValueAtTime(0.08, start + 0.018)
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(start)
    osc.stop(start + 0.3)
  })
}
