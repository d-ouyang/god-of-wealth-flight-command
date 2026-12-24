import { afterEach, describe, expect, it, vi } from 'vitest'
import { RadarAudio } from './radarAudio'

class FakeParam {
  value = 0
  cancelScheduledValues() {}
  setTargetAtTime() {}
  setValueAtTime() {}
  linearRampToValueAtTime() {}
  exponentialRampToValueAtTime() {}
}

class FakeNode {
  connect() {}
  disconnect() {}
}

class FakeGain extends FakeNode {
  gain = new FakeParam()
}

class FakeFilter extends FakeNode {
  frequency = new FakeParam()
  Q = new FakeParam()
}

class FakeScheduled extends FakeNode {
  onended: (() => void) | null = null
  start() {}
  stop() {}
}

class FakeOscillator extends FakeScheduled {
  frequency = new FakeParam()
  type: OscillatorType = 'sine'
}

class FakeBufferSource extends FakeScheduled {
  buffer: unknown = null
}

class FakeAudioContext {
  currentTime = 0
  sampleRate = 8000
  state: AudioContextState = 'running'
  destination = new FakeNode()
  oscillators: FakeOscillator[] = []
  bufferSources: FakeBufferSource[] = []
  closed = false
  createGain() {
    return new FakeGain()
  }
  createBiquadFilter() {
    return new FakeFilter()
  }
  createOscillator() {
    const node = new FakeOscillator()
    this.oscillators.push(node)
    return node
  }
  createBuffer(channels: number, length: number) {
    return { getChannelData: () => new Float32Array(length), numberOfChannels: channels, length }
  }
  createBufferSource() {
    const node = new FakeBufferSource()
    this.bufferSources.push(node)
    return node
  }
  createMediaStreamDestination() {
    return { stream: { getTracks: () => [], addTrack() {} } }
  }
  resume() {
    return Promise.resolve()
  }
  close() {
    this.closed = true
    return Promise.resolve()
  }
}

afterEach(() => vi.unstubAllGlobals())

describe('RadarAudio New Year Eve integration', () => {
  it('creates audio only after enabling and exposes the recording stream', () => {
    const contexts: FakeAudioContext[] = []
    vi.stubGlobal(
      'AudioContext',
      class extends FakeAudioContext {
        constructor() {
          super()
          contexts.push(this)
        }
      },
    )
    const audio = new RadarAudio()
    expect(audio.getStream()).toBeNull()
    expect(contexts.length).toBe(0)

    audio.setEnabled(true)
    expect(contexts.length).toBe(1)
    expect(audio.getStream()).not.toBeNull()

    audio.setEnabled(false)
    expect(audio.getStream()).toBeNull()
    audio.dispose()
    expect(contexts[0].closed).toBe(true)
  })

  it('schedules both tonal and firecracker noise voices for cues', () => {
    const contexts: FakeAudioContext[] = []
    vi.stubGlobal(
      'AudioContext',
      class extends FakeAudioContext {
        constructor() {
          super()
          contexts.push(this)
        }
      },
    )
    const audio = new RadarAudio()
    audio.setEnabled(true)
    audio.ping()
    audio.fanfare()
    expect(contexts[0].oscillators.length).toBeGreaterThan(5)
    expect(contexts[0].bufferSources.length).toBeGreaterThan(4)
    audio.dispose()
  })

  it('schedules the metallic collection cue separately from delivery bells', () => {
    const contexts: FakeAudioContext[] = []
    vi.stubGlobal(
      'AudioContext',
      class extends FakeAudioContext {
        constructor() {
          super()
          contexts.push(this)
        }
      },
    )
    const audio = new RadarAudio()
    audio.setEnabled(true)
    const ctx = contexts[0]
    const tonesBefore = ctx.oscillators.length
    const noiseBefore = ctx.bufferSources.length

    audio.collect()
    expect(ctx.oscillators.length - tonesBefore).toBeGreaterThanOrEqual(2)

    audio.bells()
    expect(ctx.bufferSources.length - noiseBefore).toBeGreaterThanOrEqual(6)
    audio.dispose()
  })

  it('keeps the collection cue silent before sound is enabled', () => {
    const contexts: FakeAudioContext[] = []
    vi.stubGlobal(
      'AudioContext',
      class extends FakeAudioContext {
        constructor() {
          super()
          contexts.push(this)
        }
      },
    )
    const audio = new RadarAudio()
    expect(() => audio.collect()).not.toThrow()
    expect(contexts.length).toBe(0)
    audio.dispose()
  })
})
