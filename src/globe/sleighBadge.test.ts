import { describe, expect, it } from 'vitest'
import { sleighBadgeLabel } from './sleighBuilder'

describe('flight callsign badge', () => {
  it('uses the Chinese callsign', () => {
    expect(sleighBadgeLabel('zh')).toBe('财神-01')
  })

  it('uses the English callsign', () => {
    expect(sleighBadgeLabel('en')).toBe('God of Wealth-01')
  })
})
