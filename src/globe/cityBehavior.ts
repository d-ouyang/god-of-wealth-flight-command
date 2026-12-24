import type { City } from '../data/worldCities'
import { isChinaCity } from '../data/chinaRegion'

export type CityBehavior = 'deliver' | 'collect'

/** China delivers ingots; every waypoint outside China collects them. */
export function cityBehavior(city: City): CityBehavior {
  return isChinaCity(city) ? 'deliver' : 'collect'
}
