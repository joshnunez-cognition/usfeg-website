// Lightweight oscillator-based arcade sound effects (zero external audio assets)

class BullpenAudio {
  private ctx: AudioContext | null = null
  private muted = false

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (!AudioCtx) return null
      try {
        this.ctx = new AudioCtx()
      } catch {
        return null
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  setMuted(muted: boolean) {
    this.muted = muted
  }

  isMuted(): boolean {
    return this.muted
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.12,
    delay = 0,
    endFreq?: number,
  ) {
    const ctx = this.getContext()
    if (!ctx) return
    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        now + duration,
      )
    }
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  }

  playDial() {
    // Crisp DTMF-style double blip
    this.tone(697, 0.08, 'sine', 0.08, 0)
    this.tone(1209, 0.08, 'sine', 0.06, 0)
    this.tone(770, 0.09, 'sine', 0.08, 0.1)
    this.tone(1336, 0.09, 'sine', 0.06, 0.1)
  }

  playCorrect(streak: number) {
    const semitoneBoost = Math.min(streak, 8)
    const base = 440 * Math.pow(2, semitoneBoost / 12)
    this.tone(base, 0.11, 'triangle', 0.12, 0)
    this.tone(base * 1.25, 0.16, 'triangle', 0.13, 0.07)
  }

  playQuickDraw() {
    this.tone(880, 0.08, 'sine', 0.1, 0, 1320)
    this.tone(1320, 0.14, 'triangle', 0.11, 0.06, 1760)
  }

  playGong() {
    // Rich metallic gong using stacked inharmonic partials
    const partials: Array<[number, number, number]> = [
      [196, 1.3, 0.16],
      [293.6, 1.1, 0.11],
      [415, 0.9, 0.08],
      [587, 0.75, 0.06],
      [830, 0.55, 0.04],
    ]
    for (const [freq, dur, gain] of partials) {
      this.tone(freq, dur, 'sine', gain, 0, freq * 0.97)
    }
    this.tone(110, 0.9, 'triangle', 0.14, 0, 95)
  }

  playHangup() {
    // Harsh phone click + descending busy buzz
    this.tone(240, 0.12, 'sawtooth', 0.1, 0, 140)
    this.tone(160, 0.22, 'sawtooth', 0.11, 0.11, 95)
  }

  playFlowState() {
    // Rising neon arcade arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5]
    notes.forEach((n, idx) => {
      this.tone(n, 0.2, 'triangle', 0.11, idx * 0.055)
    })
  }

  playShiftEnd() {
    this.tone(523.25, 0.18, 'triangle', 0.12, 0)
    this.tone(392.0, 0.18, 'triangle', 0.12, 0.16)
    this.tone(329.63, 0.35, 'triangle', 0.13, 0.32)
  }
}

export const bullpenAudio = new BullpenAudio()
