import { describe, expect, it } from 'vitest'
import { defaultPriorityFor } from '../store/flightStore'
import { flightRoute } from './flightArcs'

describe('default Shanghai route', () => {
  it('inserts Shanghai into the flight manifest as the priority stop', () => {
    const route = flightRoute(defaultPriorityFor('zh'))
    expect(route.some((city) => city.code === 'SHA')).toBe(true)
    expect(route).toHaveLength(27)
    const index = route.findIndex((city) => city.code === 'SHA')
    const prev = route[(index + route.length - 1) % route.length]
    const next = route[(index + 1) % route.length]
    expect([prev.code, next.code]).not.toEqual(['SAO', 'CHI'])
  })

  it('densifies East Asia and Oceania along the great-circle sequence', () => {
    const route = flightRoute(defaultPriorityFor('zh'))
    const codes = ['BKK', 'SIN', 'SYD', 'TPE', 'HKG', 'SHA', 'PEK', 'SEL', 'TYO']
    const indices = codes.map((code) => route.findIndex((city) => city.code === code))
    expect(indices.every((index) => index >= 0)).toBe(true)
    expect(indices).toEqual([...indices].sort((a, b) => a - b))
  })
})
