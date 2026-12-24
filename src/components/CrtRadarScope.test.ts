import { describe, expect, it } from 'vitest'
import { shanghai } from '../data/worldCities'
import { radarMapOffset, radarSector } from './CrtRadarScope'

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
})
