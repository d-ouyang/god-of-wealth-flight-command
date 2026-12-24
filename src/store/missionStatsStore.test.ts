import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { routeCities, shanghai } from '../data/worldCities'
import {
  arrivalYield,
  collectionAmount,
  deserializeStats,
  initialStats,
  reserveCost,
  serializeStats,
} from './missionStats'
import {
  collect,
  getMissionStats,
  manualDeliver,
  noteArrival,
  resupply,
  resetMissionStats,
  statsStorageKey,
  subscribeMissionStats,
} from './missionStatsStore'

const paris = routeCities.find((city) => city.code === 'PAR')!
const tokyo = routeCities.find((city) => city.code === 'TYO')!

describe('missionStatsStore', () => {
  beforeEach(() => {
    window.localStorage.clear()
    resetMissionStats()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('notifies subscribers on every commit and stops after unsubscribe', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeMissionStats(listener)
    resupply(5)
    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
    resupply(5)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('dispatches a Chinese city arrival as a delivery with a deterministic yield', () => {
    const before = getMissionStats()
    noteArrival(shanghai, 1)
    const after = getMissionStats()
    const amount = arrivalYield(shanghai)
    expect(after.gifts).toBe(before.gifts + amount)
    expect(after.reserve).toBe(94 - reserveCost(amount))
    expect(after.lastSeq).toBe(1)
    expect(after.deliveries[0]).toMatchObject({ city: shanghai, amount, kind: 'deliver' })
  })

  it('deduplicates repeated sequence numbers', () => {
    noteArrival(shanghai, 3)
    const snapshot = getMissionStats()
    noteArrival(shanghai, 3)
    noteArrival(shanghai, 2)
    expect(getMissionStats()).toBe(snapshot)
  })

  it('routes non-China arrivals to the collection branch and ignores priority bonus', () => {
    for (const city of [tokyo, paris]) {
      resetMissionStats()
      const before = getMissionStats()
      noteArrival(city, 1, city)
      const after = getMissionStats()
      expect(after.gifts, city.code).toBe(before.gifts)
      expect(after.collected, city.code).toBe(collectionAmount(city))
      expect(after.reserve, city.code).toBeGreaterThan(before.reserve)
      expect(after.deliveries[0], city.code).toMatchObject({
        city,
        kind: 'collect',
        priority: false,
      })
    }
  })

  it('keeps gifts and collected as two independent totals', () => {
    noteArrival(shanghai, 1)
    const first = getMissionStats()
    expect(first.gifts).toBe(initialStats().gifts + arrivalYield(shanghai))
    expect(first.collected).toBe(0)
    noteArrival(tokyo, 2)
    const second = getMissionStats()
    expect(second.gifts).toBe(first.gifts)
    expect(second.collected).toBe(collectionAmount(tokyo))
    noteArrival(shanghai, 3)
    const third = getMissionStats()
    expect(third.gifts).toBe(second.gifts + arrivalYield(shanghai))
    expect(third.collected).toBe(second.collected)
  })

  it('exposes resupply, manual delivery and collect commands', () => {
    resupply(5)
    expect(getMissionStats().reserve).toBe(99)
    manualDeliver(paris, shanghai)
    expect(getMissionStats().deliveries[0]).toMatchObject({ kind: 'deliver', manual: true })
    collect(tokyo)
    expect(getMissionStats().deliveries[0]).toMatchObject({ kind: 'collect' })
  })

  it('persists a snapshot that can be restored on reload', async () => {
    noteArrival(shanghai, 1)
    noteArrival(tokyo, 2)
    resupply(5)
    const stored = window.localStorage.getItem(statsStorageKey)
    expect(stored).toBeTruthy()
    expect(deserializeStats(stored)).toEqual(getMissionStats())

    vi.resetModules()
    const reloaded = await import('./missionStatsStore')
    expect(reloaded.getMissionStats()).toEqual(getMissionStats())
    expect(window.localStorage.getItem(statsStorageKey)).toBe(serializeStats(getMissionStats()))
  })

  it('falls back to session state when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })
    expect(() => noteArrival(shanghai, 1)).not.toThrow()
    expect(getMissionStats().gifts).toBe(initialStats().gifts + arrivalYield(shanghai))
  })
})
