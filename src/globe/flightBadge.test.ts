import { describe, expect, it } from 'vitest'
import { flightBadgeLabel } from './flightBuilder'

describe('flight callsign badge', () => {
  it('uses the Chinese callsign', () => {
    expect(flightBadgeLabel('zh')).toBe('财神-01')
  })

  it('uses the English callsign', () => {
    expect(flightBadgeLabel('en')).toBe('God of Wealth-01')
  })
})
