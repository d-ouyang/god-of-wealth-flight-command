type Voice = {
  hz: number
  start: number
  length: number
  volume: number
  endHz?: number
  type?: OscillatorType
}

/** All sounds are generated on demand, after the visitor turns on sound. */
export class RadarAudio {
  private ctx: AudioContext | null = null
  private bus: GainNode | null = null
  private output: MediaStreamAudioDestinationNode | null = null
  private active = false
  private lastPing = -Infinity

  setEnabled(on: boolean) {
    if (on && !this.ctx) {
      try {
        const ctx = new AudioContext()
        this.ctx = ctx
        this.bus = ctx.createGain()
        this.bus.gain.value = 0
        this.bus.connect(ctx.destination)
        if (ctx.createMediaStreamDestination) {
          this.output = ctx.createMediaStreamDestination()
          this.bus.connect(this.output)
        }
      } catch {
        return
      }
    }
    if (!this.ctx || !this.bus) return
    const { currentTime } = this.ctx
    this.active = on
    if (on && this.ctx.state === 'suspended') void this.ctx.resume().catch(() => undefined)
    this.bus.gain.cancelScheduledValues(currentTime)
    this.bus.gain.setTargetAtTime(on ? 0.52 : 0, currentTime, 0.015)
    if (on) this.chime()
  }

  private play(parts: Voice[]) {
    if (!this.active || !this.ctx || !this.bus) return
    const ctx = this.ctx
    const origin = ctx.currentTime + 0.009
    for (const { hz, start, length, volume, type, endHz } of parts) {
      const t = origin + start
      const voice = ctx.createOscillator()
      const gain = ctx.createGain()
      voice.type = type ?? 'sine'
      voice.frequency.setValueAtTime(hz, t)
      if (endHz) voice.frequency.exponentialRampToValueAtTime(endHz, t + length)
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(volume, t + 0.006)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
      voice.connect(gain)
      gain.connect(this.bus)
      voice.onended = () => {
        voice.disconnect()
        gain.disconnect()
      }
      voice.start(t)
      voice.stop(t + length + 0.005)
    }
  }

  ping() {
    if (!this.active || !this.ctx || this.ctx.currentTime - this.lastPing < 0.25) return
    this.lastPing = this.ctx.currentTime
    this.play([
      { hz: 1160, endHz: 1080, start: 0, length: 0.38, volume: 0.085 },
      { hz: 1100, endHz: 1060, start: 0.15, length: 0.42, volume: 0.02 },
    ])
  }

  chime() {
    this.play([
      { hz: 622.25, start: 0, length: 0.105, volume: 0.12, type: 'triangle' },
      { hz: 932.33, start: 0.085, length: 0.3, volume: 0.1 },
      { hz: 1864.66, start: 0.085, length: 0.17, volume: 0.014 },
    ])
  }

  fanfare() {
    this.play(
      [523.25, 659.25, 783.99, 1046.5, 1318.5].flatMap((hz, i) => [
        { hz, start: i * 0.12, length: 0.85, volume: 0.12 },
        { hz: hz * 2.01, start: i * 0.12, length: 0.48, volume: 0.025 },
        { hz: hz * 0.5, start: i * 0.12, length: 0.66, volume: 0.055 },
      ]),
    )
  }

  bells() {
    const strikes = [0, 0.058, 0.164, 0.236, 0.34, 0.448, 0.51, 0.69]
    this.play(
      strikes.flatMap((start, i) => {
        const volume = 0.01 + 0.031 * Math.sin((Math.PI * i) / strikes.length)
        const root = (i % 2 ? 1760 : 1568) * (1.05 - start * 0.13)
        return [1, 1.474, 2.331, 3.99].map((factor, j) => ({
          hz: root * factor,
          endHz: root * factor * 0.979,
          start,
          length: 0.5 - j * 0.075,
          volume: volume / (1 + j * 0.47),
        }))
      }),
    )
  }

  getStream() {
    return this.active ? (this.output?.stream ?? null) : null
  }

  dispose() {
    this.active = false
    this.output?.stream.getTracks().forEach((track) => track.stop())
    this.bus?.disconnect()
    if (this.ctx && this.ctx.state !== 'closed') void this.ctx.close().catch(() => undefined)
    this.ctx = null
    this.bus = null
    this.output = null
    this.lastPing = -Infinity
  }
}
