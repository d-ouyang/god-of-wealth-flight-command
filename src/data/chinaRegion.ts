import type { City } from './worldCities'

/** Every Chinese waypoint code, including Hong Kong, Taiwan and the border cities. */
export const chinaCityCodes: ReadonlySet<string> = new Set([
  'SHA', 'PEK', 'HKG', 'TPE', 'CAN', 'SZX', 'CTU', 'HGH', 'XIY', 'CKG',
  'WUH', 'NKG', 'HRB', 'URC', 'LXA', 'KMG', 'SYX', 'HET', 'LHW', 'XMN',
])

export const chinaBounds = { south: 18, north: 54, west: 73, east: 135 } as const

/** Areas inside the coarse rectangle that are not part of the China region. */
export const chinaExclusions = [
  { south: 33.5, north: 40.5, west: 124, east: 130.5 }, // Korean Peninsula (Seoul)
] as const

export function isChinaPoint(lat: number, lng: number, margin = 0): boolean {
  if (lat < chinaBounds.south - margin || lat > chinaBounds.north + margin) return false
  if (lng < chinaBounds.west - margin || lng > chinaBounds.east + margin) return false
  return !chinaExclusions.some(
    (zone) => lat >= zone.south && lat <= zone.north && lng >= zone.west && lng <= zone.east,
  )
}

export function isChinaCity(city: City): boolean {
  if (chinaCityCodes.has(city.code)) return true
  if (city.code === 'CST') return isChinaPoint(city.lat, city.lng)
  return false
}
