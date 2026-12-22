import { describe, expect, it } from 'vitest'
import { defaultPriorityFor } from '../store/flightStore'
import { globalOrbitLook } from './radarGlobeEngine'

describe('default global orbit', () => {
  it('looks toward East Asia for the default Shanghai stop', () => {
    const look = globalOrbitLook(defaultPriorityFor('zh').city)
    expect(look.lng).toBeGreaterThan(100)
    expect(look.lng).toBeLessThan(160)
    expect(look.lat).toBeGreaterThan(10)
    expect(look.lat).toBeLessThan(40)
  })
})
