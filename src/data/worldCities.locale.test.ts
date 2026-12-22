import { describe, expect, it } from 'vitest'
import { citiesFor, localizeCity, toronto } from './worldCities'

describe('localized cities', () => {
  it('shows Toronto as 多伦多 in Chinese', () => {
    expect(localizeCity(toronto, 'zh').name).toBe('多伦多')
    expect(localizeCity(toronto, 'en').name).toBe('Toronto')
  })

  it('sorts Chinese cities by Chinese names', () => {
    const names = citiesFor('zh').map((city) => city.name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'zh')))
    expect(names[0]).not.toBe(citiesFor('en')[0].name)
  })

  it('keeps custom city names unchanged', () => {
    const custom = { name: '海边小镇', country: 'Custom waypoint', lat: 1, lng: 2, greeting: 'Merry Christmas!', weather: 'Awaiting weather report', code: 'CST' }
    expect(localizeCity(custom, 'zh').name).toBe('海边小镇')
    expect(localizeCity(custom, 'zh').greeting).toBe('圣诞快乐！')
  })
})
