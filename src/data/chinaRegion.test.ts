import { describe, expect, it } from 'vitest'
import { localizeCity, routeCities, selectableCities, shanghai } from './worldCities'
import {
  chinaBounds,
  chinaCityCodes,
  chinaExclusions,
  isChinaCity,
  isChinaPoint,
} from './chinaRegion'

const CHINA_CODES = [
  'SHA', 'PEK', 'HKG', 'TPE', 'CAN', 'SZX', 'CTU', 'HGH', 'XIY', 'CKG',
  'WUH', 'NKG', 'HRB', 'URC', 'LXA', 'KMG', 'SYX', 'HET', 'LHW', 'XMN',
] as const

const routeCity = (code: string) => routeCities.find((city) => city.code === code)!

describe('chinaRegion', () => {
  it('defines twenty Chinese city codes inside the region', () => {
    expect(chinaCityCodes.size).toBe(20)
    expect(chinaBounds).toEqual({ south: 18, north: 54, west: 73, east: 135 })
    expect(chinaExclusions.length).toBeGreaterThan(0)
    for (const code of CHINA_CODES) {
      const city = selectableCities.find((entry) => entry.code === code)
      expect(city, code).toBeDefined()
      expect(chinaCityCodes.has(code), code).toBe(true)
      expect(isChinaCity(city!), code).toBe(true)
      expect(isChinaPoint(city!.lat, city!.lng), code).toBe(true)
      expect(isChinaPoint(city!.lat, city!.lng, 1.5), code).toBe(true)
    }
  })

  it('excludes Seoul and Tokyo while keeping non-China cities outside', () => {
    expect(isChinaCity(routeCity('SEL'))).toBe(false)
    expect(isChinaCity(routeCity('TYO'))).toBe(false)
    expect(isChinaPoint(37.5665, 126.978)).toBe(false)
    expect(isChinaPoint(35.6762, 139.6503)).toBe(false)
    for (const code of ['PAR', 'SIN', 'SYD', 'BKK']) {
      expect(isChinaCity(routeCity(code)), code).toBe(false)
    }
    expect(isChinaPoint(18.2528, 109.5119)).toBe(true)
    expect(isChinaPoint(1.3521, 103.8198)).toBe(false)
  })

  it('judges custom cities by coordinates', () => {
    const inside = { ...shanghai, name: '海边小镇', code: 'CST', lat: 31.2, lng: 121.4 }
    const outside = { ...shanghai, name: 'Far Town', code: 'CST', lat: 48.85, lng: 2.35 }
    expect(isChinaCity(inside)).toBe(true)
    expect(isChinaCity(outside)).toBe(false)
    expect(isChinaCity(localizeCity(shanghai, 'zh'))).toBe(true)
  })

  it('expands bounds with margin but keeps the exclusions', () => {
    expect(isChinaPoint(17.2, 110)).toBe(false)
    expect(isChinaPoint(17.2, 110, 1.5)).toBe(true)
    expect(isChinaPoint(37.5665, 126.978, 1.5)).toBe(false)
    expect(isChinaPoint(55.2, 110)).toBe(false)
    expect(isChinaPoint(55.2, 110, 1.5)).toBe(true)
  })
})
