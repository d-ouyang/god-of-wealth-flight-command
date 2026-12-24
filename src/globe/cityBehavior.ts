import type { City } from '../data/worldCities'

export type CityBehavior = 'deliver' | 'collect'

const collectionCodes = new Set(['TYO'])

/** Waypoints where the God of Wealth collects ingots instead of dropping them. */
export function cityBehavior(city: City): CityBehavior {
  return collectionCodes.has(city.code) ? 'collect' : 'deliver'
}
