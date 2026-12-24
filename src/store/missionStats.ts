import type { City } from '../data/worldCities'

export const initialGifts = 2418920410
export const initialReserve = 94
export const maxRecentDeliveries = 3
export const reserveLowThreshold = 20
export const resupplyPercent = 5
export const collectionReserveGain = 8
const priorityBonus = 60000

export type DeliveryKind = 'deliver' | 'collect'

export type DeliveryRecord = {
  city: City
  amount: number
  priority: boolean
  kind: DeliveryKind
  manual?: boolean
}

export type MissionStats = {
  gifts: number
  reserve: number
  arrivals: number
  collected: number
  lastSeq: number
  deliveries: DeliveryRecord[]
}

type DeliverySnapshot = {
  city: City
  amount: number
  priority: boolean
  kind: DeliveryKind
  manual?: boolean
}

type StatsSnapshot = {
  gifts: number
  reserve: number
  arrivals: number
  collected: number
  lastSeq: number
  deliveries: DeliverySnapshot[]
}

export function initialStats(): MissionStats {
  return {
    gifts: initialGifts,
    reserve: initialReserve,
    arrivals: 0,
    collected: 0,
    lastSeq: 0,
    deliveries: [],
  }
}

export function isPriorityCity(city: City, priorityCity?: City | null): boolean {
  if (!priorityCity) return false
  if (city.code === priorityCity.code && city.code !== 'CST') return true
  return (
    Math.abs(city.lat - priorityCity.lat) < 0.0001 &&
    Math.abs(city.lng - priorityCity.lng) < 0.0001
  )
}

export function arrivalYield(city: City, priorityCity?: City | null): number {
  const seed = Math.abs(
    Math.round(city.lat * 1000) * 31 + Math.round(city.lng * 1000) * 17,
  )
  const base = 12000 + (seed % 10000)
  return base + (isPriorityCity(city, priorityCity) ? priorityBonus : 0)
}

/** Reserve scarcity scales down how many ingots a waypoint can dispatch. */
export function yieldMultiplier(reserve: number): number {
  return reserve < reserveLowThreshold ? 0.5 : 1
}

export function scaledYield(city: City, priorityCity: City | null | undefined, reserve: number) {
  return Math.round(arrivalYield(city, priorityCity) * yieldMultiplier(reserve))
}

export function reserveCost(amount: number): number {
  return Math.min(10, Math.max(1, Math.round(amount / 4000)))
}

export function collectionAmount(city: City): number {
  const seed = Math.abs(
    Math.round(city.lat * 1000) * 13 + Math.round(city.lng * 1000) * 7,
  )
  return 8000 + (seed % 6000)
}

function pushRecord(stats: MissionStats, record: DeliveryRecord): MissionStats {
  return {
    ...stats,
    deliveries: [record, ...stats.deliveries].slice(0, maxRecentDeliveries),
  }
}

export function applyArrival(
  stats: MissionStats,
  city: City,
  priorityCity?: City | null,
): MissionStats {
  const amount = scaledYield(city, priorityCity, stats.reserve)
  const record: DeliveryRecord = {
    city,
    amount,
    priority: isPriorityCity(city, priorityCity),
    kind: 'deliver',
  }
  return pushRecord(
    {
      ...stats,
      gifts: stats.gifts + amount,
      reserve: Math.max(0, Math.min(100, stats.reserve - reserveCost(amount))),
      arrivals: stats.arrivals + 1,
    },
    record,
  )
}

/** Manual delivery shares the arrival semantics but is marked for the UI. */
export function applyManualDelivery(
  stats: MissionStats,
  city: City,
  priorityCity?: City | null,
): MissionStats {
  const next = applyArrival(stats, city, priorityCity)
  const [latest, ...rest] = next.deliveries
  return { ...next, deliveries: [{ ...latest, manual: true }, ...rest] }
}

/** Refill the ingot reserve without changing the delivered total. */
export function applyResupply(stats: MissionStats, percent = resupplyPercent): MissionStats {
  return {
    ...stats,
    reserve: Math.max(0, Math.min(100, stats.reserve + percent)),
  }
}

/** Collection returns ingots to the reserve instead of dispatching them. */
export function applyCollection(stats: MissionStats, city: City): MissionStats {
  const amount = collectionAmount(city)
  const record: DeliveryRecord = {
    city,
    amount,
    priority: false,
    kind: 'collect',
  }
  return pushRecord(
    {
      ...stats,
      reserve: Math.max(0, Math.min(100, stats.reserve + collectionReserveGain)),
      collected: stats.collected + amount,
      arrivals: stats.arrivals + 1,
      lastSeq: stats.lastSeq,
    },
    record,
  )
}

export function recentDeliveries(stats: MissionStats): DeliveryRecord[] {
  return stats.deliveries.slice(0, maxRecentDeliveries)
}

function snapshotRecord(record: DeliveryRecord): DeliverySnapshot {
  const { name, country, lat, lng, greeting, weather, code } = record.city
  return {
    city: { name, country, lat, lng, greeting, weather, code },
    amount: record.amount,
    priority: record.priority,
    kind: record.kind,
    ...(record.manual ? { manual: true } : {}),
  }
}

function isDeliverySnapshot(value: unknown): value is DeliverySnapshot {
  if (!value || typeof value !== 'object') return false
  const entry = value as Record<string, unknown>
  const city = entry.city as Record<string, unknown> | undefined
  return (
    typeof entry.amount === 'number' &&
    (entry.kind === 'deliver' || entry.kind === 'collect') &&
    !!city &&
    typeof city.code === 'string' &&
    typeof city.lat === 'number' &&
    typeof city.lng === 'number'
  )
}

export function serializeStats(stats: MissionStats): string {
  const snapshot: StatsSnapshot = {
    gifts: stats.gifts,
    reserve: stats.reserve,
    arrivals: stats.arrivals,
    collected: stats.collected,
    lastSeq: stats.lastSeq,
    deliveries: stats.deliveries.map(snapshotRecord),
  }
  return JSON.stringify(snapshot)
}

export function deserializeStats(raw: string | null | undefined): MissionStats | null {
  if (!raw) return null
  try {
    const data = JSON.parse(raw) as Partial<StatsSnapshot>
    const numeric = [data.gifts, data.reserve, data.arrivals, data.collected, data.lastSeq]
    if (numeric.some((value) => typeof value !== 'number' || !Number.isFinite(value))) return null
    if (!Array.isArray(data.deliveries) || !data.deliveries.every(isDeliverySnapshot)) return null
    return {
      gifts: data.gifts!,
      reserve: Math.max(0, Math.min(100, Math.round(data.reserve!))),
      arrivals: data.arrivals!,
      collected: data.collected!,
      lastSeq: data.lastSeq!,
      deliveries: data.deliveries.slice(0, maxRecentDeliveries),
    }
  } catch {
    return null
  }
}
