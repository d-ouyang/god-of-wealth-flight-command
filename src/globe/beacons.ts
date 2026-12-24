import { Raycaster, Vector2, type OrthographicCamera, type Vector3 } from 'three'
import type { City } from '../data/worldCities'
import type { Priority } from '../store/flightStore'
import { clamp, locationVector, TAU, type Point, type Projection } from './math'
import type { FlightPose } from './flightBuilder'
import type { Locale } from '../i18n/locale'
import { localizeCity } from '../data/worldCities'
import { priorityBeaconLabel } from './priorityLabel'
import { fitStageLabel } from './canvasTextFit'
type Rect = { x: number; y: number; w: number; h: number }
export type Marker = { city: City; point: Point; vector: Vector3; rect?: Rect }
function intersects(a: Rect, b: Rect) {
  return a.x < b.x + b.w + 3 && b.x < a.x + a.w + 3 && a.y < b.y + b.h + 2 && b.y < a.y + a.h + 2
}
function round(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: boolean) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  if (fill) ctx.fill()
  else ctx.stroke()
}
function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const size = i % 2 === 0 ? r : r * 0.5
    ctx.lineTo(x + Math.sin((i * Math.PI) / 5) * size, y - Math.cos((i * Math.PI) / 5) * size)
  }
  ctx.closePath()
  ctx.fill()
}
function dot(ctx: CanvasRenderingContext2D, p: Point, gold: boolean, highlighted: boolean, t: number) {
  const { x, y } = p
  const color = gold ? '#ffc331' : '#35ffc1'
  ctx.save()
  const size = gold ? 29 : highlighted ? 21 : 13
  const glow = ctx.createRadialGradient(x, y, 0, x, y, size)
  glow.addColorStop(0, gold ? '#ffc23baa' : '#31ffbd7a')
  glow.addColorStop(1, gold ? '#ff9e0000' : '#31ffbd00')
  ctx.fillStyle = glow
  ctx.fillRect(x - size, y - size, 2 * size, 2 * size)
  ctx.strokeStyle = color
  if (gold || highlighted) {
    for (let i = 0; i < 2; i++) {
      const progress = (t * 0.48 + i * 0.5) % 1
      ctx.globalAlpha = 1 - progress
      ctx.lineWidth = 1.2
      round(ctx, x, y, 7 + progress * 22, false)
    }
  }
  ctx.globalAlpha = 0.85
  ctx.lineWidth = 1.1
  round(ctx, x, y, gold ? 9 : highlighted ? 7 : 5.2, false)
  ctx.globalAlpha = 1
  ctx.fillStyle = gold ? '#ffca36' : '#46ffba'
  ctx.shadowColor = color
  ctx.shadowBlur = 8
  round(ctx, x, y, gold ? 5.3 : highlighted ? 4.1 : 3.1, true)
  ctx.shadowBlur = 0
  ctx.fillStyle = gold ? '#fff2b9' : '#cbfff1'
  round(ctx, x, y, gold ? 2.5 : 1.6, true)
  ctx.restore()
}
const shorten = (v: string, n: number) =>
  Array.from(v).length > n
    ? Array.from(v)
        .slice(0, n - 1)
        .join('') + '…'
    : v
function drawPriority(
  ctx: CanvasRenderingContext2D,
  p: Point,
  dest: Priority,
  width: number,
  height: number,
  small: boolean,
  avoid: Rect[],
  locale: Locale,
) {
  const h = small ? 22 : 31
  ctx.save()
  const base = small ? 10 : 12
  const family = locale === 'zh' ? '"Noto Sans SC", sans-serif' : '"JetBrains Mono", monospace'
  ctx.font = `600 ${base}px ${family}`
  const layout = fitStageLabel(
    priorityBeaconLabel(dest, locale, small),
    width,
    (text) => ctx.measureText(text).width,
    { base, min: small ? 7 : 9, padding: small ? 34 : 40 },
  )
  ctx.font = `600 ${layout.fontSize}px ${family}`
  const w = layout.width
  const left = clamp(Math.round(p.x - w - 24), 8, width - w - 8)
  const right = clamp(Math.round(p.x + 24), 8, width - w - 8)
  const up = small ? Math.round(Math.min(84, width * 0.21)) : 78
  const candidates = [-up, -up - 13, -up + 12, -up - 30, 36, 58, 80].flatMap((dy) =>
    [left, right].map((x) => ({
      x,
      y: Math.round(clamp(p.y + dy, small ? 38 : 10, height - h - (small ? 49 : 12))),
      w,
      h,
    })),
  )
  const clear = candidates.find((rect) => !avoid.some((other) => intersects(rect, other)))
  const { x, y } = clear ?? candidates[0]
  const leadX = clamp(p.x, x + 12, x + w - 12)
  const above = y < p.y,
    edge = above ? y + h : y
  ctx.strokeStyle = '#ffc439'
  ctx.lineWidth = 1.15
  ctx.beginPath()
  ctx.moveTo(leadX, edge)
  ctx.lineTo(leadX, edge + (above ? 8 : -8))
  ctx.lineTo(p.x, p.y + (above ? -4 : 4))
  ctx.stroke()
  ctx.fillStyle = 'rgba(34,27,13,.96)'
  ctx.shadowColor = '#ffb4295e'
  ctx.shadowBlur = 12
  ctx.beginPath()
  ctx.roundRect(x + 0.5, y + 0.5, w, h, 6)
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.stroke()
  ctx.fillStyle = '#ffca43'
  star(ctx, x + (small ? 13 : 16), y + h / 2 + 0.3, small ? 6 : 7.5)
  ctx.textBaseline = 'middle'
  ctx.fillText(layout.text, x + (small ? 24 : 30), y + h / 2 + 0.6)
  ctx.restore()
  return { x, y, w, h }
}
const sortOrder = [
  'NYC',
  'LON',
  'PAR',
  'REK',
  'MEX',
  'SAO',
  'YVR',
  'CAI',
  'OSL',
  'DXB',
  'LAX',
  'BUE',
  'CHI',
]
function importance(c: City) {
  const i = sortOrder.indexOf(c.code)
  return i === -1 ? 22 : i
}
export function drawCities(
  ctx: CanvasRenderingContext2D,
  route: City[],
  priority: Priority,
  project: Projection,
  w: number,
  h: number,
  t: number,
  s: FlightPose,
  hover: City | null,
  focus: City | null,
  locale: Locale = 'en',
) {
  const markers: Marker[] = []
  const small = w < 620
  const occupied: Rect[] = []
  if (s.visible)
    occupied.push({
      x: s.x - 52 * s.scale,
      y: s.y - s.scale * 43 - 10,
      w: 104 * s.scale,
      h: s.scale * 61 + 10,
    })
  const cities = route.slice().sort((a, b) => importance(a) - importance(b))
  for (const city of cities) {
    const vector = locationVector(city).multiplyScalar(1.005),
      point = project(vector)
    if (point.z < -0.006 || point.x < 0 || point.y < 0 || point.x > w || point.y > h) continue
    markers.push({ city, point, vector })
    occupied.push({ x: point.x - 5, y: point.y - 5, w: 10, h: 10 })
    if (city.code !== priority.city.code) dot(ctx, point, false, hover?.code === city.code || focus?.code === city.code, t)
  }
  const prime = markers.find((m) => m.city.code === priority.city.code)
  if (prime) {
    prime.rect = drawPriority(ctx, prime.point, priority, w, h, small, occupied, locale)
    occupied.push(prime.rect)
  }
  ctx.save()
  ctx.font =
    '600 ' +
    (small ? 10.5 : 12.25) +
    'px ' +
    (locale === 'zh' ? '"Noto Sans SC", sans-serif' : '"Inter", sans-serif')
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  for (const m of markers) {
    const { point: p, city: c } = m
    if (c.code === priority.city.code) continue
    const selected = hover?.code === c.code || focus?.code === c.code
    if (!selected && ((small && importance(c) > 7) || p.z < 0.045)) continue
    const str = localizeCity(c, locale).name
    const width = Math.ceil(ctx.measureText(str).width)
    const dy = small ? 17 : 18
    const positions = [
      [12, 0],
      [-width - 12, 0],
      [-width / 2, dy],
      [-width / 2, -dy],
      [8, dy],
      [-width - 8, -dy],
      [-width - 8, dy],
      [8, -dy],
    ]
    const preset: Record<string, number[]> = {
      NYC: [4, 0, 2],
      LON: [5, 1, 3],
      REK: [3, 0, 1],
      OSL: [0, 7],
      PAR: [4, 0, 2],
      CHI: [1, 6],
      LAX: [1, 6],
      MEX: [1, 2],
      YVR: [1],
      SAO: [0, 4],
      BUE: [1, 6],
    }
    let box: Rect | undefined
    for (const k of [...(preset[c.code] ?? []), 0, 1, 2, 3, 4, 5, 6, 7]) {
      const [dx, dy] = positions[k]
      const b = { x: Math.round(p.x + dx) - 2, y: Math.round(p.y + dy) - 8, w: width + 4, h: 16 }
      if (b.x < 4 || b.x + b.w > w - 4 || b.y < 9 || b.y > h - 24) continue
      if (!occupied.some((other) => intersects(b, other)) || selected) {
        box = b
        break
      }
    }
    if (!box) continue
    m.rect = box
    occupied.push(box)
    ctx.lineWidth = 3.8
    ctx.strokeStyle = 'rgba(1,9,20,.93)'
    ctx.strokeText(str, box.x + 2, box.y + 8)
    ctx.fillStyle = selected ? '#65ffd3' : '#ecf6ff'
    ctx.fillText(str, box.x + 2, box.y + 8)
  }
  if (prime) dot(ctx, prime.point, true, true, t)
  ctx.restore()
  return markers
}
export function pickBeacon(
  markers: Marker[],
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  camera: OrthographicCamera,
) {
  const ray = new Raycaster()
  ray.setFromCamera(new Vector2((x / w) * 2 - 1, 1 - (y / h) * 2), camera)
  let nearest: City | null = null,
    dist = w < 640 ? 14 : 11
  for (const marker of markers) {
    const d = ray.ray.distanceToPoint(marker.vector) * r
    if (d < dist) {
      nearest = marker.city
      dist = d
    }
  }
  if (nearest) return nearest
  for (const { city, rect: b } of markers) {
    if (b && x >= b.x - 2 && x <= b.x + b.w + 2 && y >= b.y - 1 && y <= b.y + b.h + 1) return city
  }
  return null
}
/** Inward counterpart of drawDrop: contracting rings gather ingots back to the city. */
export function drawCollect(ctx: CanvasRenderingContext2D, point: Point, age: number) {
  if (age < 0 || age > 3 || point.z < 0) return
  ctx.save()
  const ringColors = ['#FBBF24', '#8C2F39', '#C8922A']
  for (let j = 0; j < 3; j++) {
    const a = (age - j * 0.3) / 2
    if (a < 0 || a > 1) continue
    const radius = 5 + 47 * (1 - a)
    ctx.globalAlpha = 0.35 + 0.6 * a
    ctx.lineWidth = 1.2 + 1.8 * a
    ctx.strokeStyle = ringColors[j]
    round(ctx, point.x, point.y, radius, false)
    ctx.fillStyle = '#F5C451'
    const seed = radius * 0.72
    for (let k = 0; k < 3; k++) {
      const angle = (k / 3) * TAU + j * 0.4
      star(ctx, point.x + Math.cos(angle) * seed, point.y + Math.sin(angle) * seed, 1.6 + 1.4 * a)
    }
  }
  ctx.restore()
}

export function drawDrop(ctx: CanvasRenderingContext2D, point: Point, age: number) {
  if (age < 0 || age > 3 || point.z < 0) return
  ctx.save()
  for (let j = 0; j < 3; j++) {
    const a = (age - j * 0.3) / 2
    if (a < 0 || a > 1) continue
    ctx.globalAlpha = (1 - a) * 0.9
    ctx.lineWidth = 2
    ctx.strokeStyle = '#ffc64c'
    round(ctx, point.x, point.y, 4 + 48 * a, false)
    ctx.translate(point.x, point.y - 33 * (1 - a))
    ctx.fillStyle = '#ff5353'
    ctx.fillRect(-4, -4, 8, 8)
    ctx.fillStyle = '#ffda5c'
    ctx.fillRect(-5, -2, 10, 2)
    ctx.fillRect(-1, -5, 2, 9)
    ctx.translate(-point.x, -point.y + 33 * (1 - a))
  }
  ctx.restore()
}
