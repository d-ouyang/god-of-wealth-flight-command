import { describe, expect, it } from 'vitest'
import { localizeCity, routeCities, shanghai } from '../data/worldCities'
import { cityBehavior } from './cityBehavior'

const CHINA_CODES = new Set([
  'SHA', 'PEK', 'HKG', 'TPE', 'CAN', 'SZX', 'CTU', 'HGH', 'XIY', 'CKG',
  'WUH', 'NKG', 'HRB', 'URC', 'LXA', 'KMG', 'SYX', 'HET', 'LHW', 'XMN',
])
const routeCity = (code: string) => routeCities.find((city) => city.code === code)!

describe('cityBehavior', () => {
  it('delivers in China and collects everywhere else', () => {
    const china = routeCities.filter((city) => CHINA_CODES.has(city.code))
    expect(china.length).toBeGreaterThanOrEqual(16)
    for (const city of china) expect(cityBehavior(city), city.code).toBe('deliver')
    for (const city of routeCities.filter((entry) => !CHINA_CODES.has(entry.code))) {
      expect(cityBehavior(city), city.code).toBe('collect')
    }
  })

  it('marks Tokyo, Seoul and Paris as collection waypoints', () => {
    expect(cityBehavior(routeCity('TYO'))).toBe('collect')
    expect(cityBehavior(routeCity('SEL'))).toBe('collect')
    expect(cityBehavior(routeCity('PAR'))).toBe('collect')
    expect(cityBehavior(routeCity('SIN'))).toBe('collect')
  })

  it('survives localization and judges custom waypoints by coordinates', () => {
    expect(cityBehavior(localizeCity(shanghai, 'zh'))).toBe('deliver')
    expect(cityBehavior(localizeCity(routeCity('TYO'), 'zh'))).toBe('collect')
    expect(cityBehavior({ ...shanghai, name: '海边小镇', code: 'CST' })).toBe('deliver')
    expect(cityBehavior({ ...shanghai, name: 'Far Town', code: 'CST', lat: 48.85, lng: 2.35 })).toBe(
      'collect',
    )
  })
})
