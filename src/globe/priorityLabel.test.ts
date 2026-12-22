import { describe, expect, it } from 'vitest'
import { shanghai } from '../data/worldCities'
import { defaultPriorityFor } from '../store/flightStore'
import { priorityBeaconLabel } from './priorityLabel'

describe('priority beacon label', () => {
  it('uses the English beacon wording', () => {
    expect(priorityBeaconLabel(defaultPriorityFor('en'), 'en')).toBe('Shanghai · FOR OUYANG')
  })

  it('uses the Chinese beacon wording', () => {
    expect(priorityBeaconLabel({ ...defaultPriorityFor('zh'), city: shanghai }, 'zh')).toBe(
      '上海 · 致 欧阳',
    )
  })
})
