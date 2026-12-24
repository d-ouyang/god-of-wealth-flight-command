import { describe, expect, it } from 'vitest'
import { arrivalSound } from './arrivalSound'

describe('arrivalSound', () => {
  it('maps collection arrivals to collect and China deliveries to bells', () => {
    expect(arrivalSound('collect')).toBe('collect')
    expect(arrivalSound('deliver')).toBe('bells')
  })
})
