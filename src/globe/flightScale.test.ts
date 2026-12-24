import { describe, expect, it } from 'vitest'
import { flightScale } from './flightBuilder'

describe('flightScale', () => {
  it('shrinks the sprite relative to the route on a desktop stage', () => {
    expect(flightScale(0, 385, 1440)).toBeCloseTo(0.945, 3)
    expect(flightScale(1, 385, 1440)).toBeCloseTo(1.5225, 3)
    expect(flightScale(1, 385, 1440)).toBeLessThanOrEqual(1.6)
    expect(flightScale(1, 9999, 1440)).toBeCloseTo(1.5225, 3)
  })

  it('stays visible on a 390 mobile stage and keeps chase larger than cruise', () => {
    expect(flightScale(0, 168, 390)).toBeCloseTo(0.522, 3)
    expect(flightScale(1, 168, 390)).toBeCloseTo(0.841, 3)
    expect(flightScale(0, 168, 390)).toBeGreaterThan(0.45)
    expect(flightScale(1, 385, 1440)).toBeGreaterThan(flightScale(0, 385, 1440))
  })

  it('clamps the stage factor between 0.58 and 1.05', () => {
    expect(flightScale(0, 0, 100)).toBeCloseTo(0.9 * 0.58, 5)
    expect(flightScale(0, 100000, 100000)).toBeCloseTo(0.9 * 1.05, 5)
  })
})
