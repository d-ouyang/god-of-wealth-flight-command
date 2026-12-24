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

const ORIGINAL_NEW_CODES = ['CAN', 'SZX', 'CTU', 'HGH', 'XIY', 'CKG', 'WUH', 'NKG'] as const
const BORDER_CODES = ['HRB', 'URC', 'LXA', 'KMG', 'SYX', 'HET', 'LHW', 'XMN'] as const
const NEW_CODES = [...ORIGINAL_NEW_CODES, ...BORDER_CODES]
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
    expect(route.length).toBeGreaterThanOrEqual(18)
    expect(route.length).toBeLessThanOrEqual(22)
    const codes = codesOf(route)
    expect(codes.every((code) => CHINA_CODES.has(code))).toBe(true)
    expect(codes).toEqual(expect.arrayContaining([...NEW_CODES, 'PEK', 'SHA', 'HKG', 'TPE']))
    expect(new Set(codes).size).toBe(codes.length)
    expect(new Set(codes).size).toBe(20)
    expect(routeModes).toContain('china-focus')
    expect(routeModes).toHaveLength(4)
  })

  it('densifies the global route with border Chinese cities and keeps 38-42 stops', () => {
    const codes = codesOf(routeCities)
    expect(routeCities.length).toBeGreaterThanOrEqual(38)
    expect(routeCities.length).toBeLessThanOrEqual(42)
    const chinese = codes.filter((code) => CHINA_CODES.has(code))
    expect(chinese.length).toBeGreaterThanOrEqual(16)
    expect(chinese.length).toBeLessThanOrEqual(18)
    for (const code of BORDER_CODES) expect(codes).toContain(code)
    expect(ascending(sequenceIndices(routeCities))).toBe(true)
  })

  it('keeps every route mode free of duplicate city codes', () => {
    for (const [mode, cities] of Object.entries(modes)) {
      const codes = codesOf(cities)
      expect(codes.length, mode).toBeGreaterThan(0)
      expect(new Set(codes).size, mode).toBe(codes.length)
    }
    expect(codesOf(expressCities)).toHaveLength(12)
    expect(eastAsiaCities.length).toBeGreaterThanOrEqual(18)
    expect(eastAsiaCities.length).toBeLessThanOrEqual(22)
    expect(codesOf(eastAsiaCities)).toEqual(
      expect.arrayContaining(['KMG', 'URC', 'LXA', 'HRB', 'SYX', 'HET']),
    )
    expect(codesOf(eastAsiaCities).filter((code) => EAST_ASIA_BASE.includes(code))).toEqual(EAST_ASIA_BASE)
  })

  it('keeps every Chinese coordinate inside China with the right country and greeting', () => {
    const codes = codesOf(selectableCities)
    expect(new Set(codes).size).toBe(codes.length)
    expect(codesOf(selectableCities)).toEqual(
      [...codesOf(selectableCities)].sort((a, b) => {
        const nameOf = (code: string) => selectableCities.find((city) => city.code === code)!.name
        return nameOf(a).localeCompare(nameOf(b), 'en')
      }),
    )
    for (const code of CHINA_CODES) {
      const found = selectableCities.find((city) => city.code === code)
      expect(found, code).toBeDefined()
      const entry = found!
      expect(entry.lat).toBeGreaterThanOrEqual(18)
      expect(entry.lat).toBeLessThanOrEqual(54)
      expect(entry.lng).toBeGreaterThanOrEqual(73)
      expect(entry.lng).toBeLessThanOrEqual(135)
      expect(localizeCity(entry, 'en').country).toBe('China')
      expect(localizeCity(entry, 'zh').country).toMatch(/^中国/)
      expect(localizeCity(entry, 'en').greeting).toBe('Gong Xi Fa Cai')
      expect(localizeCity(entry, 'zh').greeting).toBe('恭喜发财')
    }
  })

  it('keeps all Chinese cities in one contiguous block on the global route', () => {
    const codes = codesOf(routeCities)
    const chinaIndices = codes
      .map((code, index) => (CHINA_CODES.has(code) ? index : -1))
      .filter((index) => index >= 0)
    expect(chinaIndices).toHaveLength(17)
    for (let i = 1; i < chinaIndices.length; i++) {
      expect(chinaIndices[i], `gap before Chinese city ${i}`).toBe(chinaIndices[i - 1] + 1)
    }
    const between = codes
      .slice(chinaIndices[0], chinaIndices[chinaIndices.length - 1] + 1)
      .filter((code) => !CHINA_CODES.has(code))
    expect(between).toEqual([])
    const kmg = codes.indexOf('KMG')
    expect(codes[kmg - 1], 'KMG previous stop').toBe('SYX')
    expect(codes[kmg + 1], 'KMG next stop').toBe('LXA')
    expect(codes).not.toContain('CTU')
  })

  it('keeps the original East Asia and Oceania order in the long routes', () => {
    expect(ascending(sequenceIndices(routeCities))).toBe(true)
    expect(codesOf(eastAsiaCities).filter((code) => EAST_ASIA_BASE.includes(code))).toEqual(EAST_ASIA_BASE)
  })
})
