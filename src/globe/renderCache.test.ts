import { describe, expect, it } from 'vitest'
import { renderKey } from './renderCache'

const view = { lat: 24.123, lng: 140.456 }
const r = 320.5

describe('renderKey', () => {
  it('changes when time advances across quantization steps', () => {
    expect(renderKey(view, r, false, 0)).not.toBe(renderKey(view, r, false, 0.25))
    expect(renderKey(view, r, false, 0.25)).not.toBe(renderKey(view, r, false, 0.5))
  })

  it('keeps the key inside one 12fps quantization step', () => {
    expect(renderKey(view, r, false, 0)).toBe(renderKey(view, r, false, 1 / 24))
    expect(renderKey(view, r, false, 0.1)).toBe(renderKey(view, r, false, 0.12))
  })

  it('stays constant when time is zero (reduced motion)', () => {
    const baseline = renderKey(view, r, false, 0)
    for (let i = 0; i < 20; i++) {
      expect(renderKey(view, r, false, 0)).toBe(baseline)
    }
  })

  it('changes when view, radius, or moving state changes', () => {
    const baseline = renderKey(view, r, false, 0)
    expect(renderKey({ ...view, lat: 26 }, r, false, 0)).not.toBe(baseline)
    expect(renderKey({ ...view, lng: 142 }, r, false, 0)).not.toBe(baseline)
    expect(renderKey(view, r + 10, false, 0)).not.toBe(baseline)
    expect(renderKey(view, r, true, 0)).not.toBe(baseline)
  })
})
