import { CatmullRomCurve3, Vector3 } from 'three'
import { routeCitiesByMode, type City } from '../data/worldCities'
import type { Priority } from '../store/flightStore'
import { blendDirections, clamp, locationVector, type Projection } from './math'
import { getRouteMode, getRouteModeState, sameCity, type RouteMode } from './routeMode'

export function citiesForMode(mode: RouteMode = getRouteMode()): City[] {
  return routeCitiesByMode[mode]
}

function insertShortest(route: City[], city: City): City[] {
  // Insert the shortest detour along the existing sequence of great circles.
  let insert = route.length - 1,
    best = Infinity
  const target = locationVector(city)
  route.forEach((c, i) => {
    const a = locationVector(c),
      b = locationVector(route[(i + 1) % route.length])
    const cost = a.angleTo(target) + target.angleTo(b) - a.angleTo(b)
    if (cost < best) {
      best = cost
      insert = i + 1
    }
  })
  return [...route.slice(0, insert), city, ...route.slice(insert)]
}

export function flightRoute(p: Priority): City[] {
  const base = citiesForMode()
  const same = (c: City) =>
    Math.abs(c.lat - p.city.lat) < 0.0001 && Math.abs(c.lng - p.city.lng) < 0.0001
  let route = base.some(same) ? base.map((c) => (same(c) ? p.city : c)) : insertShortest(base, p.city)
  const override = getRouteModeState().override
  if (!override) return route
  const { city, afterCode } = override
  route = route.filter((c) => !sameCity(c, city))
  if (!route.length) return [city]
  const anchor = afterCode ? route.findIndex((c) => c.code === afterCode) : -1
  if (anchor >= 0) return [...route.slice(0, anchor + 1), city, ...route.slice(anchor + 1)]
  return insertShortest(route, city)
}
export function makeArc(from: City, to: City) {
  const a = locationVector(from),
    b = locationVector(to),
    angle = a.angleTo(b)
  const height = clamp(angle * 0.145, 0.018, 0.19)
  const points = Array.from({ length: 33 }, (_, i) =>
    blendDirections(a, b, i / 32).multiplyScalar(1.005 + height * Math.sin((i * Math.PI) / 32)),
  )
  const curve = new CatmullRomCurve3(points)
  return { from, to, curve, points: curve.getPoints(96), duration: clamp(32 + angle * 69, 38, 155) }
}
export type Arc = ReturnType<typeof makeArc>
export function makeArcs(cities: City[]) {
  return cities.map((city, i) => makeArc(city, cities[(i + 1) % cities.length]))
}
export type FlightFrame = {
  from: City
  next: City
  nextIndex: number
  arrivalSeq: number
  pos: Vector3
  progress: number
  eta: number
  arc: Arc
  elapsed: number
}
export class Flight {
  route: City[]
  arcs: Arc[]
  index = 0
  progress = 0.445
  elapsed = 0
  arrivalSeq = 0
  constructor(p: Priority) {
    this.route = flightRoute(p)
    this.arcs = makeArcs(this.route)
    this.index = (this.route.indexOf(p.city) + this.route.length - 1) % this.route.length
    this.progress = 0.38
  }
  reroute(p: Priority) {
    const prev = this.frame()
    this.route = flightRoute(p)
    this.arcs = makeArcs(this.route)
    this.index = Math.max(0, this.route.indexOf(p.city) - 1)
    if (this.route.indexOf(p.city) === 0) this.index = this.arcs.length - 1
    const current = this.arcs[this.index]
    const vector = prev.pos.clone().normalize()
    const a = {
      ...prev.from,
      lat: (Math.asin(vector.y) * 180) / Math.PI,
      lng: (Math.atan2(-vector.z, vector.x) * 180) / Math.PI,
    }
    const arc = makeArc(a, p.city)
    const start = prev.pos.length() - 1.005
    arc.curve.points.forEach((v, i) => v.setLength(v.length() + start * (1 - i / 32)))
    arc.points = arc.curve.getPoints(96)
    this.arcs[this.index] = { ...arc, from: current.from }
    this.progress = 0
  }
  step(seconds: number) {
    this.elapsed += seconds
    const arc = this.arcs[this.index]
    this.progress += seconds / arc.duration
    if (this.progress >= 1) {
      this.progress -= 1
      this.arcs[this.index] = makeArc(this.route[this.index], arc.to)
      this.index = (this.index + 1) % this.arcs.length
      this.arrivalSeq += 1
      return arc.to
    }
  }
  frame(): FlightFrame {
    const arc = this.arcs[this.index]
    return {
      from: arc.from,
      next: arc.to,
      nextIndex: (this.index + 1) % this.arcs.length,
      arrivalSeq: this.arrivalSeq,
      pos: arc.curve.getPoint(this.progress),
      progress: this.progress,
      eta: (1 - this.progress) * arc.duration,
      arc,
      elapsed: this.elapsed,
    }
  }
}
export function drawRoutes(
  ctx: CanvasRenderingContext2D,
  arcs: Arc[],
  now: Arc,
  project: Projection,
  priority: City,
  time: number,
  progress: number,
) {
  ctx.save()
  ctx.lineCap = 'round'
  for (const arc of arcs) {
    const gold = arc.to === priority || arc.from === priority
    const active = arc === now
    let drawing = false
    ctx.beginPath()
    for (const [index, v] of arc.points.entries()) {
      if (active && Math.abs(index / 96 - progress) < 0.12) {
        drawing = false
        continue
      }
      const { x, y, z } = project(v)
      const seen = z >= 0 || v.lengthSq() - z * z >= 1.001
      if (!seen) {
        drawing = false
        continue
      }
      if (drawing) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
      drawing = true
    }
    const color = gold ? '#ffca47' : '#34f5ac'
    ctx.setLineDash([])
    ctx.lineWidth = active ? 6 : 4
    ctx.globalAlpha = active ? 0.12 : 0.05
    ctx.strokeStyle = color
    ctx.stroke()
    ctx.lineWidth = active ? 1.65 : 1.25
    ctx.globalAlpha = active ? 1 : gold ? 0.94 : 0.79
    ctx.shadowBlur = active ? 8 : 4
    ctx.shadowColor = color
    if (!active && !gold) ctx.setLineDash([4, 4.5])
    ctx.lineDashOffset = -time * 4
    ctx.stroke()
    if (gold && !active) {
      ctx.shadowBlur = 8
      const pos = arc.curve.getPoint((0.44 + time * 0.055) % 1)
      const tracer = project(pos)
      if (tracer.z > 0) {
        ctx.beginPath()
        ctx.arc(tracer.x, tracer.y, 2.2, 0, Math.PI * 2)
        ctx.fillStyle = '#fff7cc'
        ctx.fill()
      }
    }
    ctx.shadowBlur = 0
  }
  ctx.restore()
}
