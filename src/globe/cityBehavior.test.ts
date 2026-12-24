import { describe, expect, it } from 'vitest'
import { localizeCity, routeCities, shanghai } from '../data/worldCities'
import { cityBehavior } from './cityBehavior'

const tokyo = routeCities.find((city) => city.code === 'TYO')!

describe('cityBehavior', () => {
  it('marks Tokyo as a collection waypoint', () => {
    expect(cityBehavior(tokyo)).toBe('collect')
  })

  it('keeps the other waypoints as deliveries', () => {
    expect(cityBehavior(shanghai)).toBe('deliver')
    expect(routeCities.filter((city) => cityBehavior(city) === 'collect')).toEqual([tokyo])
  })

  it('survives localization and custom waypoints', () => {
    expect(cityBehavior(localizeCity(tokyo, 'zh'))).toBe('collect')
    expect(cityBehavior({ ...shanghai, name: '海边小镇', code: 'CST' })).toBe('deliver')
  })
})
