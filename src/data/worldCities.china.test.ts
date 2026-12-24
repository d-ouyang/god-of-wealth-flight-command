import { describe, expect, it } from 'vitest'
import {
  eastAsiaCities,
  expressCities,
  localizeCity,
  routeCities,
  routeCitiesByMode,
  selectableCities,
  type City,
} from './worldCities'
import { routeModes } from '../globe/routeMode'

const NEW_CODES = ['CAN', 'SZX', 'CTU', 'HGH', 'XIY', 'CKG', 'WUH', 'NKG'] as const
const CHINA_CODES = new Set<string>(['PEK', 'SHA', 'HKG', 'TPE', ...NEW_CODES])
const EAST_ASIA_SEQUENCE = ['BKK', 'SIN', 'SYD', 'TPE', 'HKG', 'SHA', 'PEK', 'SEL', 'TYO']
const EAST_ASIA_BASE = ['SHA', 'PEK', 'SEL', 'TYO', 'TPE', 'HKG', 'MNL', 'BKK', 'SIN', 'JKT', 'SYD', 'MEL']
const modes = routeCitiesByMode as Record<string, City[]>

const codesOf = (cities: City[]) => cities.map((city) => city.code)
const ascending = (indices: number[]) => indices.every((index) => index >= 0)
  && indices.every((index, i) => i === 0 || indices[i - 1] < index)
const sequenceIndices = (cities: City[]) =>
  EAST_ASIA_SEQUENCE.map((code) => codesOf(cities).indexOf(code))

describe('china-route-favor city data', () => {
  it('provides a china-focus mode made only of Chinese cities', () => {
    const route = modes['china-focus']
    expect(route).toBeDefined()
    expect(route.length).toBeGreaterThanOrEqual(10)
    expect(route.length).toBeLessThanOrEqual(12)
    const codes = codesOf(route)
    expect(codes.every((code) => CHINA_CODES.has(code))).toBe(true)
    expect(codes).toEqual(expect.arrayContaining([...NEW_CODES]))
    expect(new Set(codes).size).toBe(codes.length)
    expect(codes).toEqual([
      'PEK', 'NKG', 'SHA', 'HGH', 'WUH', 'TPE', 'HKG', 'SZX', 'CAN', 'CKG', 'CTU', 'XIY',
    ])
    expect(routeModes).toContain('china-focus')
    expect(routeModes).toHaveLength(4)
  })

  it('densifies the global route with 4-6 new Chinese cities and keeps 30-34 stops', () => {
    const codes = codesOf(routeCities)
    expect(routeCities.length).toBeGreaterThanOrEqual(30)
    expect(routeCities.length).toBeLessThanOrEqual(34)
    const chinese = codes.filter((code) => CHINA_CODES.has(code))
    expect(chinese.length).toBeGreaterThanOrEqual(8)
    expect(chinese.length).toBeLessThanOrEqual(10)
    const inserted = NEW_CODES.filter((code) => codes.includes(code))
    expect(inserted.length).toBeGreaterThanOrEqual(4)
    expect(inserted.length).toBeLessThanOrEqual(6)
    expect(ascending(sequenceIndices(routeCities))).toBe(true)
  })

  it('keeps every route mode free of duplicate city codes', () => {
    for (const [mode, cities] of Object.entries(modes)) {
      const codes = codesOf(cities)
      expect(codes.length, mode).toBeGreaterThan(0)
      expect(new Set(codes).size, mode).toBe(codes.length)
    }
    expect(codesOf(expressCities)).toHaveLength(12)
    expect(eastAsiaCities.length).toBeLessThanOrEqual(14)
    expect(codesOf(eastAsiaCities).filter((code) => EAST_ASIA_BASE.includes(code))).toEqual(EAST_ASIA_BASE)
  })

  it('places the eight new coordinates inside China with the right country and greeting', () => {
    const codes = codesOf(selectableCities)
    expect(new Set(codes).size).toBe(codes.length)
    expect(codesOf(selectableCities)).toEqual(
      [...codesOf(selectableCities)].sort((a, b) => {
        const nameOf = (code: string) => selectableCities.find((city) => city.code === code)!.name
        return nameOf(a).localeCompare(nameOf(b), 'en')
      }),
    )
    for (const code of NEW_CODES) {
      const found = selectableCities.find((city) => city.code === code)
      expect(found, code).toBeDefined()
      const entry = found!
      expect(entry.lat).toBeGreaterThanOrEqual(18)
      expect(entry.lat).toBeLessThanOrEqual(54)
      expect(entry.lng).toBeGreaterThanOrEqual(73)
      expect(entry.lng).toBeLessThanOrEqual(135)
      expect(localizeCity(entry, 'en').country).toBe('China')
      expect(localizeCity(entry, 'zh').country).toBe('中国')
      expect(localizeCity(entry, 'en').greeting).toBe('Gong Xi Fa Cai')
      expect(localizeCity(entry, 'zh').greeting).toBe('恭喜发财')
    }
  })

  it('keeps the original East Asia and Oceania order in the long routes', () => {
    expect(ascending(sequenceIndices(routeCities))).toBe(true)
    expect(codesOf(eastAsiaCities).filter((code) => EAST_ASIA_BASE.includes(code))).toEqual(EAST_ASIA_BASE)
  })
})
