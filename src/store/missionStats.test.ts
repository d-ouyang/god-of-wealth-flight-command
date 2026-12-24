import { describe, expect, it } from 'vitest'
import { localizeCity, routeCities, shanghai } from '../data/worldCities'
import {
  applyArrival,
  applyCollection,
  applyManualDelivery,
  applyResupply,
  arrivalYield,
  collectionAmount,
  deserializeStats,
  initialStats,
  recentDeliveries,
  reserveCost,
  reserveLowThreshold,
  scaledYield,
  serializeStats,
  yieldMultiplier,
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
      { city: paris, amount, priority: false, kind: 'deliver' },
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

describe('shared mission economy functions', () => {
  it('halves the yield when the reserve runs low', () => {
    expect(yieldMultiplier(94)).toBe(1)
    expect(yieldMultiplier(reserveLowThreshold)).toBe(1)
    expect(yieldMultiplier(reserveLowThreshold - 1)).toBe(0.5)
    expect(scaledYield(paris, shanghai, 94)).toBe(arrivalYield(paris, shanghai))
    expect(scaledYield(paris, shanghai, 10)).toBe(
      Math.round(arrivalYield(paris, shanghai) * 0.5),
    )
  })

  it('resupplies only the reserve and clamps to 100', () => {
    const before = initialStats()
    const after = applyResupply(before, 5)
    expect(after.reserve).toBe(99)
    expect(after.gifts).toBe(before.gifts)
    expect(after.arrivals).toBe(before.arrivals)
    expect(applyResupply({ ...after, reserve: 98 }, 5).reserve).toBe(100)
    expect(before.reserve).toBe(94)
  })

  it('marks a manual delivery without changing the arrival semantics', () => {
    const before = initialStats()
    const after = applyManualDelivery(before, paris, shanghai)
    const expected = arrivalYield(paris, shanghai)
    expect(after.gifts).toBe(before.gifts + expected)
    expect(after.deliveries[0]).toMatchObject({
      amount: expected,
      kind: 'deliver',
      manual: true,
    })
    expect(before.deliveries).toEqual([])
  })

  it('collects ingots into the reserve instead of dispatching them', () => {
    const before = { ...initialStats(), reserve: 60 }
    const after = applyCollection(before, tokyo)
    expect(after.gifts).toBe(before.gifts)
    expect(after.reserve).toBe(68)
    expect(after.collected).toBe(collectionAmount(tokyo))
    expect(after.deliveries[0]).toMatchObject({
      city: tokyo,
      amount: collectionAmount(tokyo),
      kind: 'collect',
    })
    expect(before.reserve).toBe(60)
  })

  it('round-trips a serializable snapshot and rejects corrupt data', () => {
    let stats: MissionStats = applyArrival(initialStats(), paris, shanghai)
    stats = applyManualDelivery(stats, london, shanghai)
    stats = { ...stats, lastSeq: 7 }
    const restored = deserializeStats(serializeStats(stats))
    expect(restored).toEqual(stats)
    expect(deserializeStats(null)).toBeNull()
    expect(deserializeStats('not json')).toBeNull()
    expect(deserializeStats('{"gifts":1}')).toBeNull()
    expect(deserializeStats(serializeStats({ ...stats, reserve: 999 }))?.reserve).toBe(100)
  })
})
