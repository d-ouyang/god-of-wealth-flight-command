import { describe, expect, it } from 'vitest'
import { auroraPalette, rgbTriplet } from './visualPalette'

describe("New Year's Eve aurora palette", () => {
  it('uses warm gold and dark red as the primary colors', () => {
    expect(auroraPalette.gold).toBe('#FBBF24')
    expect(auroraPalette.lightGold).toBe('#F5C451')
    expect(auroraPalette.ochre).toBe('#C8922A')
    expect(auroraPalette.crimson).toBe('#8C2F39')
  })

  it('keeps a small cool night-sky accent', () => {
    expect(auroraPalette.night).toBe('#4C6FFF')
    const [r, g, b] = rgbTriplet(auroraPalette.night)
    expect(b).toBeGreaterThan(r)
    expect(b).toBeGreaterThan(g)
  })
})
