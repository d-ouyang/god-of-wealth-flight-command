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

  it('dispatches a normal arrival as a delivery with a deterministic yield', () => {
    const before = getMissionStats()
    noteArrival(paris, 1, shanghai)
    const after = getMissionStats()
    const amount = arrivalYield(paris, shanghai)
    expect(after.gifts).toBe(before.gifts + amount)
    expect(after.reserve).toBe(94 - reserveCost(amount))
    expect(after.lastSeq).toBe(1)
    expect(after.deliveries[0]).toMatchObject({ city: paris, amount, kind: 'deliver' })
  })

  it('deduplicates repeated sequence numbers', () => {
    noteArrival(paris, 3, shanghai)
    const snapshot = getMissionStats()
    noteArrival(paris, 3, shanghai)
    noteArrival(paris, 2, shanghai)
    expect(getMissionStats()).toBe(snapshot)
  })

  it('routes Tokyo arrivals to the collection branch', () => {
    const before = getMissionStats()
    noteArrival(tokyo, 1, shanghai)
    const after = getMissionStats()
    expect(after.gifts).toBe(before.gifts)
    expect(after.collected).toBe(collectionAmount(tokyo))
    expect(after.reserve).toBeGreaterThan(before.reserve)
    expect(after.deliveries[0]).toMatchObject({ city: tokyo, kind: 'collect' })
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
    noteArrival(paris, 1, shanghai)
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
    expect(() => noteArrival(paris, 1, shanghai)).not.toThrow()
    expect(getMissionStats().gifts).toBe(initialStats().gifts + arrivalYield(paris, shanghai))
  })
})
