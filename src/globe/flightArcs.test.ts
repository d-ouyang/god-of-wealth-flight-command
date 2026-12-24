import { afterEach, describe, expect, it } from 'vitest'
import { routeCities, shanghai } from '../data/worldCities'
import { defaultPriorityFor } from '../store/flightStore'
import { Flight } from './flightArcs'
import { resetRouteMode, setNextStop, setRouteMode } from './routeMode'

const priority = defaultPriorityFor('zh')

describe('Flight arrival sequence', () => {
  afterEach(() => resetRouteMode())

  it('starts at zero and exposes the sequence on the frame', () => {
    const flight = new Flight(priority)
    expect(flight.frame().arrivalSeq).toBe(0)
    expect(flight.arrivalSeq).toBe(0)
  })

  it('does not advance while cruising inside one arc', () => {
    const flight = new Flight(priority)
    const duration = flight.frame().arc.duration
    for (let i = 0; i < 3; i++) expect(flight.step(duration * 0.2)).toBeUndefined()
    expect(flight.frame().arrivalSeq).toBe(0)
  })

  it('increments exactly once when an arc endpoint is crossed', () => {
    const flight = new Flight(priority)
    const duration = flight.frame().arc.duration
    const delivered = flight.step(duration * 1.05)
    expect(delivered).toBeDefined()
    expect(flight.frame().arrivalSeq).toBe(1)
    expect(flight.step(duration * 0.2)).toBeUndefined()
    expect(flight.frame().arrivalSeq).toBe(1)
  })

  it('does not increment when the route mode or next stop changes', () => {
    const flight = new Flight(priority)
    const duration = flight.frame().arc.duration
    flight.step(duration * 1.05)
    const before = flight.frame().arrivalSeq
    setRouteMode('express')
    expect(flight.frame().arrivalSeq).toBe(before)
    setNextStop(routeCities.find((city) => city.code === 'LON')!)
    expect(flight.frame().arrivalSeq).toBe(before)
    expect(shanghai.code).toBe('SHA')
  })
})
