import { nyeCues, type NyeVoice } from './nyeVoices'

/** All sounds are generated on demand, after the visitor turns on sound. */
export class RadarAudio {
  private ctx: AudioContext | null = null
  private bus: GainNode | null = null
  private output: MediaStreamAudioDestinationNode | null = null
  private noise: AudioBuffer | null = null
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
        const length = Math.floor(ctx.sampleRate * 0.35)
        this.noise = ctx.createBuffer(1, length, ctx.sampleRate)
        const samples = this.noise.getChannelData(0)
        for (let i = 0; i < length; i++) samples[i] = Math.random() * 2 - 1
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

  private play(voices: NyeVoice[]) {
    if (!this.active || !this.ctx || !this.bus) return
    const ctx = this.ctx
    const origin = ctx.currentTime + 0.009
    for (const voice of voices) {
      const t = origin + voice.start
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(voice.volume, t + 0.004)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + voice.length)
      gain.connect(this.bus)

      if (voice.kind === 'noise' && this.noise) {
        const source = ctx.createBufferSource()
        const filter = ctx.createBiquadFilter()
        source.buffer = this.noise
        filter.type = 'bandpass'
        filter.frequency.setValueAtTime(voice.filterHz ?? 2400, t)
        filter.Q.setValueAtTime(0.85, t)
        source.connect(filter)
        filter.connect(gain)
        source.onended = () => {
          source.disconnect()
          filter.disconnect()
          gain.disconnect()
        }
        source.start(t)
        source.stop(t + voice.length + 0.005)
      } else if (voice.hz) {
        const osc = ctx.createOscillator()
        osc.type = voice.type ?? 'triangle'
        osc.frequency.setValueAtTime(voice.hz, t)
        if (voice.endHz) osc.frequency.exponentialRampToValueAtTime(voice.endHz, t + voice.length)
        osc.connect(gain)
        osc.onended = () => {
          osc.disconnect()
          gain.disconnect()
        }
        osc.start(t)
        osc.stop(t + voice.length + 0.005)
      }
    }
  }

  ping() {
    if (!this.active || !this.ctx || this.ctx.currentTime - this.lastPing < 0.25) return
    this.lastPing = this.ctx.currentTime
    this.play(nyeCues.ping())
  }

  chime() {
    this.play(nyeCues.chime())
  }

  fanfare() {
    this.play(nyeCues.fanfare())
  }

  bells() {
    this.play(nyeCues.bells())
  }

  collect() {
    this.play(nyeCues.collect())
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
    this.noise = null
    this.lastPing = -Infinity
  }
}
