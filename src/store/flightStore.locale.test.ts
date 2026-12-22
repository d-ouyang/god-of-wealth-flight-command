import { describe, expect, it } from 'vitest'
import { toronto } from '../data/worldCities'
import { shareURL } from './flightStore'

describe('gift hash language boundary', () => {
  it('does not put locale into the share URL', () => {
    const url = shareURL({
      recipient: 'Leo',
      city: toronto,
      gift: 'Wooden Astronomy Telescope & Cocoa Kit',
      note: 'Look for a golden trail in the sky. Merry Christmas!',
    })
    expect(url).toContain('#gift=')
    expect(url.toLowerCase()).not.toContain('locale')
    expect(url).not.toContain('lang=')
    const payload = url.split('#gift=')[1]
    const json = new TextDecoder().decode(
      Uint8Array.from(atob(payload.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)),
    )
    expect(JSON.parse(json)).toHaveLength(4)
  })
})
