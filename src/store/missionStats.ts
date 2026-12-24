import type { City } from '../data/worldCities'

export const initialGifts = 2418920410
export const initialReserve = 94
export const maxRecentDeliveries = 3
const priorityBonus = 60000

export type DeliveryRecord = {
  city: City
  amount: number
  priority: boolean
}

export type MissionStats = {
  gifts: number
  reserve: number
  arrivals: number
  deliveries: DeliveryRecord[]
}

export function initialStats(): MissionStats {
  return {
    gifts: initialGifts,
    reserve: initialReserve,
    arrivals: 0,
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

export function reserveCost(amount: number): number {
  return Math.min(10, Math.max(1, Math.round(amount / 4000)))
}

export function applyArrival(
  stats: MissionStats,
  city: City,
  priorityCity?: City | null,
): MissionStats {
  const amount = arrivalYield(city, priorityCity)
  const record: DeliveryRecord = {
    city,
    amount,
    priority: isPriorityCity(city, priorityCity),
  }
  return {
    gifts: stats.gifts + amount,
    reserve: Math.max(0, Math.min(100, stats.reserve - reserveCost(amount))),
    arrivals: stats.arrivals + 1,
    deliveries: [record, ...stats.deliveries].slice(0, maxRecentDeliveries),
  }
}

export function recentDeliveries(stats: MissionStats): DeliveryRecord[] {
  return stats.deliveries.slice(0, maxRecentDeliveries)
}
