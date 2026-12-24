import { describe, expect, it } from 'vitest'
import { nyeCues, type NyeVoice } from './nyeVoices'

describe('New Year Eve audio cues', () => {
  it('uses a soft gong tap for the periodic ping', () => {
    const voices = nyeCues.ping()
    expect(voices.some((v: NyeVoice) => v.kind === 'tone' && (v.hz ?? 0) < 600)).toBe(true)
    expect(voices.every((v) => v.length > 0 && v.length < 1.2)).toBe(true)
  })

  it('combines gong and drum voices for interface chimes', () => {
    const voices = nyeCues.chime()
    expect(voices.some((v) => v.kind === 'tone' && (v.hz ?? 0) < 180)).toBe(true)
    expect(voices.some((v) => v.kind === 'tone' && (v.hz ?? 0) >= 180 && (v.hz ?? 0) < 700)).toBe(true)
  })

  it('uses drum roll, gong and firecracker bursts for priority lock fanfare', () => {
    const voices = nyeCues.fanfare()
    const drums = voices.filter((v) => v.kind === 'tone' && (v.hz ?? 0) < 180)
    const gongs = voices.filter((v) => v.kind === 'tone' && (v.hz ?? 0) >= 180 && (v.hz ?? 0) < 700)
    const crackers = voices.filter((v) => v.kind === 'noise')
    expect(drums.length).toBeGreaterThanOrEqual(3)
    expect(gongs.length).toBeGreaterThanOrEqual(2)
    expect(crackers.length).toBeGreaterThanOrEqual(4)
  })

  it('uses firecracker bursts and small gong for arrival and chase bells', () => {
    const voices = nyeCues.bells()
    expect(voices.filter((v) => v.kind === 'noise').length).toBeGreaterThanOrEqual(6)
    expect(voices.some((v) => v.kind === 'tone' && (v.hz ?? 0) < 700)).toBe(true)
  })

  it('uses bright metallic coin tones for collecting ingots', () => {
    const voices = nyeCues.collect()
    const metallic = voices.filter((v) => v.kind === 'tone' && (v.hz ?? 0) >= 1000)
    expect(metallic.length).toBeGreaterThanOrEqual(2)
    expect(voices.every((v) => v.length > 0 && v.length < 0.8)).toBe(true)
    const collectNoise = voices.filter((v) => v.kind === 'noise').length
    const bellsNoise = nyeCues.bells().filter((v) => v.kind === 'noise').length
    expect(collectNoise).toBeLessThan(bellsNoise)
  })

  it('keeps every cue local and within safe gain bounds', () => {
    for (const cue of Object.values(nyeCues)) {
      for (const voice of cue()) {
        expect(voice.volume).toBeGreaterThan(0)
        expect(voice.volume).toBeLessThanOrEqual(0.32)
        expect(voice.start).toBeGreaterThanOrEqual(0)
        expect(JSON.stringify(voice)).not.toMatch(/https?:|\.mp3|\.wav/)
      }
    }
  })
})
