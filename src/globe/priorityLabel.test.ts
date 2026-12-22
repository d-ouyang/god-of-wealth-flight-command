import { describe, expect, it } from 'vitest'
import { toronto } from '../data/worldCities'
import { priorityBeaconLabel } from './priorityLabel'

describe('priority beacon label', () => {
  const priority = {
    recipient: 'Leo',
    city: toronto,
    gift: 'gift',
    note: 'note',
  }

  it('uses the English beacon wording', () => {
    expect(priorityBeaconLabel(priority, 'en')).toBe('Toronto · FOR LEO')
  })

  it('uses the Chinese beacon wording', () => {
    expect(priorityBeaconLabel(priority, 'zh')).toBe('多伦多 · 致 LEO')
  })
})
