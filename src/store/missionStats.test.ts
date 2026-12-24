import { describe, expect, it } from 'vitest'
import { localizeCity, routeCities, shanghai } from '../data/worldCities'
import {
  applyArrival,
  arrivalYield,
  initialStats,
  recentDeliveries,
  reserveCost,
  type MissionStats,
} from './missionStats'

const paris = routeCities.find((city) => city.code === 'PAR')!
const london = routeCities.find((city) => city.code === 'LON')!
const tokyo = routeCities.find((city) => city.code === 'TYO')!

describe('missionStats', () => {
  it('starts from the established gifts and reserve baseline with no deliveries', () => {
    const stats = initialStats()
    expect(stats.gifts).toBe(2418920410)
    expect(stats.reserve).toBe(94)
    expect(stats.arrivals).toBe(0)
    expect(recentDeliveries(stats)).toEqual([])
  })

  it('computes a deterministic five-digit yield for each city', () => {
    const amount = arrivalYield(paris, shanghai)
    expect(amount).toBe(arrivalYield(paris, shanghai))
    expect(amount).toBeGreaterThanOrEqual(10000)
    expect(amount).toBeLessThan(100000)
    expect(arrivalYield(london, shanghai)).not.toBe(amount)
  })

  it('adds a one-time priority bonus only when arriving at the priority city', () => {
    const bonus = arrivalYield(shanghai, shanghai) - arrivalYield(shanghai, null)
    expect(bonus).toBeGreaterThan(0)
    expect(arrivalYield(localizeCity(shanghai, 'zh'), shanghai)).toBe(
      arrivalYield(shanghai, shanghai),
    )
    expect(arrivalYield(shanghai, localizeCity(shanghai, 'zh'))).toBe(
      arrivalYield(shanghai, shanghai),
    )
    expect(arrivalYield(paris, shanghai)).toBe(arrivalYield(paris, null))
  })

  it('recognizes a custom priority city by coordinates', () => {
    const custom = { ...shanghai, name: '海边小镇', code: 'CST' }
    expect(arrivalYield(shanghai, custom)).toBe(arrivalYield(shanghai, shanghai))
    expect(arrivalYield(paris, custom)).toBe(arrivalYield(paris, null))
  })

  it('applies an arrival without mutating the previous stats', () => {
    const before = initialStats()
    const after = applyArrival(before, paris, shanghai)
    const amount = arrivalYield(paris, shanghai)
    expect(before.gifts).toBe(2418920410)
    expect(before.reserve).toBe(94)
    expect(before.deliveries).toEqual([])
    expect(after.gifts).toBe(2418920410 + amount)
    expect(after.reserve).toBe(94 - reserveCost(amount))
    expect(after.arrivals).toBe(1)
    expect(recentDeliveries(after)).toEqual([
      { city: paris, amount, priority: false },
    ])
  })

  it('counts the priority bonus once on that arrival and not on later arrivals', () => {
    const first = applyArrival(initialStats(), shanghai, shanghai)
    const priorityAmount = arrivalYield(shanghai, shanghai)
    expect(first.gifts).toBe(2418920410 + priorityAmount)
    expect(recentDeliveries(first)[0].priority).toBe(true)

    const second = applyArrival(first, paris, shanghai)
    expect(second.gifts - first.gifts).toBe(arrivalYield(paris, shanghai))
    expect(recentDeliveries(second)[0].priority).toBe(false)
  })

  it('keeps reserve within 0..100 even after many arrivals', () => {
    let stats: MissionStats = initialStats()
    for (let i = 0; i < 40; i++) {
      stats = applyArrival(stats, routeCities[i % routeCities.length], shanghai)
      expect(Number.isInteger(stats.reserve)).toBe(true)
      expect(stats.reserve).toBeGreaterThanOrEqual(0)
      expect(stats.reserve).toBeLessThanOrEqual(100)
      expect(stats.reserve).toBeLessThanOrEqual(initialStats().reserve)
    }
    expect(stats.reserve).toBe(0)
  })

  it('retains only the three most recent deliveries in reverse chronological order', () => {
    let stats: MissionStats = initialStats()
    for (const city of [paris, london, tokyo, shanghai]) {
      stats = applyArrival(stats, city, shanghai)
    }
    expect(recentDeliveries(stats)).toHaveLength(3)
    expect(recentDeliveries(stats).map((entry) => entry.city.code)).toEqual([
      'SHA',
      'TYO',
      'LON',
    ])
    expect(recentDeliveries(stats).map((entry) => entry.amount)).toEqual([
      arrivalYield(shanghai, shanghai),
      arrivalYield(tokyo, shanghai),
      arrivalYield(london, shanghai),
    ])
    expect(stats.deliveries).toHaveLength(3)
  })
})
