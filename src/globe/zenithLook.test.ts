import { describe, expect, it } from 'vitest'
import { defaultPriorityFor } from '../store/flightStore'
import { zenithLook } from './radarGlobeEngine'

describe('zenith camera look', () => {
  it('looks over East Asia for the default Shanghai stop', () => {
    const look = zenithLook(defaultPriorityFor('zh').city)
    expect(look.lat).toBeCloseTo(49.2304)
    expect(look.lng).toBeCloseTo(121.4737)
    expect(look.lat).toBeLessThan(70)
    expect(look.lng).toBeGreaterThan(90)
    expect(look.lng).toBeLessThan(150)
  })

  it('clamps the latitude while preserving the city longitude', () => {
    const city = defaultPriorityFor('zh').city
    expect(zenithLook({ ...city, lat: 80 }).lat).toBe(62)
    expect(zenithLook({ ...city, lat: -80 }).lat).toBe(-62)
    expect(zenithLook({ ...city, lat: 80 }).lng).toBe(city.lng)
  })
})
