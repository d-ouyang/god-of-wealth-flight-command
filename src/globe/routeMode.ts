import { routeCitiesByMode, type City } from '../data/worldCities'

export type RouteMode = keyof typeof routeCitiesByMode
export const routeModes: RouteMode[] = Object.keys(routeCitiesByMode) as RouteMode[]

export type RouteOverride = { city: City; afterCode?: string }
export type RouteState = { mode: RouteMode; override: RouteOverride | null }
export type RouteLeg = { from: City; next: City }

export function sameCity(a: City, b: City) {
  return (
    a.code === b.code &&
    Math.abs(a.lat - b.lat) < 0.0001 &&
    Math.abs(a.lng - b.lng) < 0.0001
  )
}

let state: RouteState = { mode: 'global', override: null }
const listeners = new Set<() => void>()
let legProvider: (() => RouteLeg | null) | null = null

function emit() {
  for (const listener of listeners) listener()
}

function commit(next: RouteState) {
  if (next.mode === state.mode && next.override === state.override) return
  state = next
  emit()
}

export function subscribeRouteMode(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getRouteModeState(): RouteState {
  return state
}

export function getRouteMode(): RouteMode {
  return state.mode
}

export function getNextStop(): City | null {
  return state.override?.city ?? null
}

export function setRouteMode(mode: RouteMode) {
  commit({ mode, override: null })
}

export function clearNextStop() {
  if (!state.override) return
  commit({ mode: state.mode, override: null })
}

export function setNextStop(city: City) {
  const prev = state.override
  if (prev && sameCity(prev.city, city)) {
    commit({ mode: state.mode, override: null })
    return
  }
  const leg = legProvider?.()
  commit({ mode: state.mode, override: { city, afterCode: leg?.next.code } })
}

export function resetRouteMode() {
  commit({ mode: 'global', override: null })
}

export function setRouteLegProvider(provider: (() => RouteLeg | null) | null) {
  legProvider = provider
}

export function clearRouteLegProvider(provider: () => RouteLeg | null) {
  if (legProvider === provider) legProvider = null
}
