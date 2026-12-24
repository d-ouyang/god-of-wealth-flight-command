import { afterEach, describe, expect, it, vi } from 'vitest'
import { shanghai, toronto } from '../data/worldCities'
import { getMessages } from '../i18n/messages'
import { defaultPriorityFor } from '../store/flightStore'
import type { MissionStats } from '../store/missionStats'
import { getMissionStats } from '../store/missionStatsStore'
import { drawPoster } from './poster'
import { downloadName } from './exportRadar'

function probeCanvas(measure = (text: string) => text.length * 12) {
  const texts: string[] = []
  const gradient = { addColorStop() {} }
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(_target, key) {
      if (key === 'fillText') return (value: unknown) => texts.push(String(value))
      if (key === 'measureText') return (value: string) => ({ width: measure(String(value)) })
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

function stats(): MissionStats {
  return {
    gifts: 2418920410,
    reserve: 94,
    arrivals: 2,
    collected: 0,
    lastSeq: 2,
    deliveries: [
      { city: shanghai, amount: 72000, priority: true, kind: 'deliver' },
      { city: toronto, amount: 15000, priority: false, kind: 'collect' },
    ],
  }
}

describe('share poster artwork', () => {
  afterEach(() => vi.restoreAllMocks())

  it('draws a 1080 × 1920 Chinese poster with live telemetry', () => {
    const texts = probeCanvas()
    const canvas = document.createElement('canvas')
    drawPoster(canvas, defaultPriorityFor('zh'), 'zh', stats())
    const art = texts.join('\n')
    expect(canvas.width).toBe(1080)
    expect(canvas.height).toBe(1920)
    const copy = getMessages('zh').exportContent
    for (const label of [
      copy.artwork.posterTitle,
      copy.artwork.posterSubtitle,
      copy.artwork.blessing,
      copy.artwork.issued,
      copy.artwork.statsLabel,
      copy.artwork.routeLabel,
      copy.statsGifts,
      copy.statsReserve,
      copy.statsRecent,
    ]) {
      expect(art).toContain(label)
    }
    expect(art).toContain('上海')
    expect(art).toContain('欧阳')
    expect(art).toContain('2,418,920,410')
    expect(art).toContain('94%')
    expect(art).toContain('多伦多')
  })

  it('switches to English wording and city names', () => {
    const texts = probeCanvas()
    const canvas = document.createElement('canvas')
    drawPoster(canvas, defaultPriorityFor('en'), 'en', stats())
    const art = texts.join('\n')
    const copy = getMessages('en').exportContent
    expect(art).toContain(copy.artwork.posterTitle)
    expect(art).toContain(copy.artwork.posterSubtitle)
    expect(art).toContain(copy.artwork.blessing)
    expect(art).toContain(copy.statsGifts)
    expect(art).toContain(copy.statsReserve)
    expect(art).toContain('Shanghai')
    expect(art).toContain('Ouyang')
    expect(art).toContain('Toronto')
    expect(art).toContain('2,418,920,410')
    expect(art).not.toContain('财神送福')
  })

  it('reads the shared mission stats store when stats are omitted', () => {
    const texts = probeCanvas()
    const canvas = document.createElement('canvas')
    drawPoster(canvas, defaultPriorityFor('zh'), 'zh')
    const art = texts.join('\n')
    expect(art).toContain(getMissionStats().gifts.toLocaleString('en-US'))
    expect(art).toContain(getMissionStats().reserve + '%')
  })

  it('wraps long recipient text instead of clipping it', () => {
    const texts = probeCanvas((text) => text.length * 40)
    const canvas = document.createElement('canvas')
    const priority = { ...defaultPriorityFor('zh'), recipient: '很长的收礼人名字'.repeat(6) }
    drawPoster(canvas, priority, 'zh', stats())
    expect(texts.join('\n')).toContain('…')
  })

  it('keeps downloadName() compatible for the poster filename', () => {
    const copy = getMessages('zh').exportContent
    expect(downloadName(copy.posterFile, '欧阳', 'png')).toBe('财神海报-欧阳.png')
    expect(downloadName(getMessages('en').exportContent.posterFile, 'Ouyang', 'png')).toBe(
      'God-of-Wealth-Poster-Ouyang.png',
    )
  })
})
