import { afterEach, describe, expect, it, vi } from 'vitest'
import { shanghai, toronto } from '../data/worldCities'
import { getMessages } from '../i18n/messages'
import { defaultPriorityFor } from '../store/flightStore'
import type { MissionStats } from '../store/missionStats'
import { getMissionStats } from '../store/missionStatsStore'
import { drawCertificate } from './certificate'

function probeCanvas() {
  const texts: string[] = []
  const gradient = { addColorStop() {} }
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(_target, key) {
      if (key === 'fillText') return (value: unknown) => texts.push(String(value))
      if (key === 'measureText') return (value: string) => ({ width: String(value).length * 12 })
      if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => gradient
      return () => undefined
    },
    set: () => true,
  })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    ctx as unknown as CanvasRenderingContext2D,
  )
  return texts
}

const telemetry: MissionStats = {
  gifts: 2418996410,
  reserve: 87,
  arrivals: 3,
  collected: 0,
  lastSeq: 3,
  deliveries: [
    { city: shanghai, amount: 76000, priority: true, kind: 'deliver' },
    { city: toronto, amount: 14000, priority: false, kind: 'deliver' },
  ],
}

describe('certificate telemetry summary', () => {
  afterEach(() => vi.restoreAllMocks())

  it('adds a Chinese telemetry summary from injected stats', () => {
    const texts = probeCanvas()
    const canvas = document.createElement('canvas')
    drawCertificate(canvas, defaultPriorityFor('zh'), 'zh', telemetry)
    const art = texts.join('\n')
    const copy = getMessages('zh').exportContent
    expect(canvas.width).toBe(2400)
    expect(canvas.height).toBe(1600)
    expect(art).toContain(copy.statsGifts)
    expect(art).toContain(copy.statsReserve)
    expect(art).toContain(copy.statsRecent)
    expect(art).toContain('2,418,996,410')
    expect(art).toContain('87%')
    expect(art).toContain(copy.artwork.title)
  })

  it('keeps the existing three-argument call compatible with the shared store', () => {
    const texts = probeCanvas()
    const canvas = document.createElement('canvas')
    drawCertificate(canvas, defaultPriorityFor('en'), 'en')
    const art = texts.join('\n')
    expect(art).toContain(getMessages('en').exportContent.statsGifts)
    expect(art).toContain(getMissionStats().gifts.toLocaleString('en-US'))
    expect(art).toContain(getMissionStats().reserve + '%')
    expect(art).toContain("NEW YEAR'S EVE")
  })
})
