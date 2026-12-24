import { createElement } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { shanghai } from '../data/worldCities'
import { getMessages } from '../i18n/messages'
import { CrtRadarScope, radarMapOffset, radarRange, radarSector } from './CrtRadarScope'

describe('CRT radar sector', () => {
  it('defaults to East Asia instead of the North Atlantic', () => {
    const sector = radarSector()
    expect(sector.lng).toBeGreaterThan(90)
    expect(sector.lng).toBeLessThan(150)
    expect(sector.lat).toBeGreaterThan(15)
    expect(sector.lat).toBeLessThan(45)
    expect(sector.longitudeSpan).toBe(120)
  })

  it('keeps Shanghai inside the default radar sector', () => {
    const sector = radarSector()
    expect(Math.abs(shanghai.lng - sector.lng)).toBeLessThanOrEqual(sector.longitudeSpan / 2)
    expect(Math.abs(shanghai.lat - sector.lat)).toBeLessThanOrEqual(
      (sector.longitudeSpan * sector.latitudeScale) / 2,
    )
  })

  it('uses the south-positive vector latitude convention', () => {
    const sector = radarSector()
    const offset = radarMapOffset()
    expect(offset.x).toBeCloseTo((-4096 * 4 * sector.lng) / 360)
    expect(offset.y).toBeCloseTo((-4096 * 4 * (90 + sector.lat)) / 360)
  })

  it('maps all three sector indexes to their geographic centers and spans', () => {
    expect(radarSector(0)).toMatchObject({ lat: 31, lng: 121, longitudeSpan: 120 })
    expect(radarSector(1)).toMatchObject({ lat: 45, lng: -40, longitudeSpan: 120 })
    expect(radarSector(2)).toMatchObject({ lat: 20, lng: 0, longitudeSpan: 360 })
    expect(radarSector(9)).toEqual(radarSector(0))
  })

  it('updates the south-positive map offset for each sector', () => {
    for (const index of [0, 1, 2]) {
      const sector = radarSector(index)
      const offset = radarMapOffset(index)
      expect(offset.x).toBeCloseTo((-4096 * 4 * sector.lng) / 360)
      expect(offset.y).toBeCloseTo((-4096 * 4 * (90 + sector.lat)) / 360)
    }
    expect(radarMapOffset(1).x).toBeGreaterThan(0)
    expect(radarMapOffset(2).x).toBeCloseTo(0)
  })
})

describe('CRT radar range', () => {
  it('defaults to 500 NM with four rings', () => {
    expect(radarRange()).toEqual({ nm: 500, label: '500 NM', rings: 4 })
  })

  it('scales ring count and label across the three range options', () => {
    expect(radarRange(0).nm).toBe(500)
    expect(radarRange(1).nm).toBe(1000)
    expect(radarRange(2).nm).toBe(2000)
    expect([0, 1, 2].map((i) => radarRange(i).rings)).toEqual([4, 8, 16])
    expect([0, 1, 2].map((i) => radarRange(i).label)).toEqual(getMessages('en').content.hud.rangeOptions)
    expect(radarRange(9)).toEqual(radarRange(0))
  })
})

function renderScope(locale: 'zh' | 'en') {
  return render(createElement(CrtRadarScope, { reduced: true, locale }))
}

describe('CRT radar controls', () => {
  afterEach(() => cleanup())

  it('defaults to 500 NM and East Asia in Chinese', () => {
    renderScope('zh')
    expect(screen.getByRole('img', { name: '雷达屏' })).toBeInTheDocument()
    for (const label of ['500 NM', '1000 NM', '2000 NM']) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument()
    }
    for (const label of ['东亚', '北大西洋', '全球']) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument()
    }
    expect(screen.getByRole('button', { name: '500 NM' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '东亚' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '1000 NM' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: '北大西洋' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('switches range and sector on click', async () => {
    renderScope('zh')
    await userEvent.click(screen.getByRole('button', { name: '2000 NM' }))
    await userEvent.click(screen.getByRole('button', { name: '全球' }))
    expect(screen.getByRole('button', { name: '2000 NM' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '500 NM' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: '全球' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '东亚' })).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(screen.getByRole('button', { name: '1000 NM' }))
    await userEvent.click(screen.getByRole('button', { name: '北大西洋' }))
    expect(screen.getByRole('button', { name: '1000 NM' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '北大西洋' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('uses shared English copy in English locale', () => {
    renderScope('en')
    const hud = getMessages('en').content.hud
    expect(screen.getByRole('img', { name: hud.radar })).toBeInTheDocument()
    for (const label of hud.rangeOptions) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument()
    }
    for (const label of hud.sectors) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument()
    }
    expect(screen.getByRole('button', { name: hud.rangeOptions[0] })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: hud.sectors[0] })).toHaveAttribute('aria-pressed', 'true')
  })
})
