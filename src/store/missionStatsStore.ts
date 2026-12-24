import type { City } from '../data/worldCities'
import { cityBehavior } from '../globe/cityBehavior'
import {
  applyArrival,
  applyCollection,
  applyManualDelivery,
  applyResupply,
  deserializeStats,
  initialStats,
  serializeStats,
  type MissionStats,
} from './missionStats'

export const statsStorageKey = 'god-of-wealth.mission-stats'

const listeners = new Set<() => void>()

function load(): MissionStats {
  try {
    return deserializeStats(window.localStorage.getItem(statsStorageKey)) ?? initialStats()
  } catch {
    return initialStats()
  }
}

let state: MissionStats = load()

function emit() {
  for (const listener of listeners) listener()
}

function commit(next: MissionStats) {
  if (next === state) return
  state = next
  try {
    window.localStorage.setItem(statsStorageKey, serializeStats(state))
  } catch {
    // Storage can be disabled or full; keep the in-session state.
  }
  emit()
}

export function getMissionStats(): MissionStats {
  return state
}

export function subscribeMissionStats(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Engine arrivals are deduplicated by their explicit sequence number. */
export function noteArrival(city: City, seq: number, priorityCity?: City | null) {
  if (seq <= state.lastSeq) return
  const base = { ...state, lastSeq: seq }
  commit(
    cityBehavior(city) === 'collect'
      ? applyCollection(base, city)
      : applyArrival(base, city, priorityCity),
  )
}

export function resupply(percent?: number) {
  commit(applyResupply(state, percent))
}

export function manualDeliver(city: City, priorityCity?: City | null) {
  commit(applyManualDelivery(state, city, priorityCity))
}

export function collect(city: City) {
  commit(applyCollection(state, city))
}

export function resetMissionStats() {
  commit(initialStats())
}
