import { afterEach, describe, expect, it, vi } from 'vitest'
import { Flight } from '../globe/flightArcs'
import { getMessages } from '../i18n/messages'
import { localizeCity } from '../data/worldCities'
import { defaultPriorityFor } from '../store/flightStore'
import type { MissionStats } from '../store/missionStats'
import { getMissionStats } from '../store/missionStatsStore'
import { downloadName, filmSeconds, previewFilm } from './exportRadar'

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
  deliveries: [],
}

describe('film overlay telemetry', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  function stubFrames() {
    vi.stubGlobal('requestAnimationFrame', () => 1)
    vi.stubGlobal('cancelAnimationFrame', () => undefined)
  }

  it('shows next stop, ETA and delivered ingots with optional frame and stats', () => {
    stubFrames()
    const texts = probeCanvas()
    const priority = defaultPriorityFor('zh')
    const frame = new Flight(priority).frame()
    const canvas = document.createElement('canvas')
    const feed = document.createElement('canvas')
    const stop = previewFilm(canvas, feed, priority, 'zh', { frame, stats: telemetry })
    const art = texts.join('\n')
    expect(art).toContain('NEXT')
    expect(art).toContain('ETA')
    expect(art).toContain(localizeCity(frame.next, 'zh').name)
    expect(art).toContain(getMessages('zh').exportContent.statsGifts)
    expect(art).toContain('2,418,996,410')
    expect(art).toContain('LIVE')
    expect(typeof stop).toBe('function')
    stop()
  })

  it('keeps the original four-argument call working and reads the shared store', () => {
    stubFrames()
    const texts = probeCanvas()
    const priority = defaultPriorityFor('en')
    const canvas = document.createElement('canvas')
    const feed = document.createElement('canvas')
    previewFilm(canvas, feed, priority, 'en')()
    const art = texts.join('\n')
    expect(art).toContain(getMessages('en').exportContent.statsGifts)
    expect(art).toContain(getMissionStats().gifts.toLocaleString('en-US'))
    expect(art).toContain('LIVE')
  })

  it('keeps the export contract unchanged', () => {
    expect(filmSeconds).toBe(20)
    expect(downloadName(getMessages('zh').exportContent.certificateFile, '欧阳', 'png')).toBe(
      '除夕官方证书-欧阳.png',
    )
    expect(downloadName(getMessages('en').exportContent.filmFile, 'Ouyang', 'webm')).toBe(
      'God-of-Wealth-Cruise-Ouyang.webm',
    )
  })
})
