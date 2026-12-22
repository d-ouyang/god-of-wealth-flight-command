import * as T from 'three'
import { makeRandom, type Point, type Projection, TAU } from './math'
import type { FlightFrame } from './flightArcs'
import type { Locale } from '../i18n/locale'
import { getMessages } from '../i18n/messages'

type Piece = { color: string; path: number[][]; z: number; depth: number }
const pieces: Piece[] = []
function part(color: string, z: number, depth: number, ...path: number[][]) {
  pieces.push({ color, z, depth, path })
}
function ellipse(color: string, x: number, y: number, w: number, h: number, z: number, depth = 1) {
  part(
    color,
    z,
    depth,
    ...Array.from({ length: 18 }, (_, i) => [
      x + w * Math.cos((TAU * i) / 18),
      y + h * Math.sin((TAU * i) / 18),
    ]),
  )
}
function line(color: string, w: number, z: number, ...path: number[][]) {
  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i - 1],
      [a, b] = path[i]
    const l = Math.max(1, Math.hypot(a - x, b - y)),
      u = ((b - y) / l) * w * 0.5,
      v = (-(a - x) / l) * w * 0.5
    part(color, z, 0.5, [x - u, y - v], [x + u, y + v], [a + u, b + v], [a - u, b - v])
  }
}
const red = '#f72341',
  gold = '#ffc85e',
  cream = '#fff6dc',
  orange = '#c68240',
  fur = '#e9ae69'
line(gold, 1.4, 1, [-49, 12], [-20, 12], [-15, 11], [-12, 8], [-12, 6], [-14, 6])
line(gold, 1.8, 1, [-42, 7], [-40, 12])
line(gold, 1.8, 1, [-23, 6], [-25, 12])
ellipse('#ae5125', -42, -4, 8, 8, 1, 3)
part('#e9a12e', 1, 2, [-45, -9], [-49, -15], [-40, -14], [-41, -9])
line('#36c988', 2, 2, [-47, -10], [-41, -10])
ellipse('#b41329', -30, -3, 7.5, 9, 2, 3)
ellipse('#f2a882', -28, -10, 5, 5, 3, 3)
ellipse(cream, -31.6, -10, 2.5, 4.6, 6.3)
ellipse(cream, -28.4, -7.1, 3.5, 3.6, 6.3)
ellipse(cream, -24, -6.8, 3.55, 4.4, 6.4)
ellipse(cream, -23, -4.5, 2.7, 2.6, 6.6)
ellipse('#452924', -26.2, -11.3, 0.77, 0.84, 7.7)
ellipse('#ff927b', -23.3, -9.3, 1.32, 1.12, 7.9)
part(red, 4, 1, [-34, -12], [-31, -20], [-40, -16], [-33, -23], [-27, -21], [-23, -13])
ellipse(cream, -40, -16, 2, 2, 4)
line(cream, 2.7, 8, [-34, -13], [-29, -14], [-23, -13])
line(red, 3.4, 7.5, [-31, -4], [-24, -1], [-18, -5])
line(cream, 2.8, 8, [-20, -6], [-18, -3])
ellipse('#0e6356', -17.6, -5.4, 1.7, 1.75, 8)
line(gold, 0.85, 1, [-19, -4], [-5, 1], [5, 0], [26, -1], [44, -5])
part(
  '#a90d2b',
  3,
  3,
  [-51, -6],
  [-47, -5],
  [-35, 1],
  [-23, 1],
  [-17, -4],
  [-13, -5],
  [-18, 4],
  [-23, 8],
  [-43, 8],
)
part(red, 6, 1, [-49, -5], [-39, 0], [-27, 1], [-17, -3], [-20, 3], [-25, 6], [-42, 6])
line(gold, 1.5, 8, [-51, -6], [-46, -5], [-39, -0.5], [-26, 0.5], [-19, -2], [-16, -5], [-13, -5])
line('#f4b443', 1.2, 7, [-44, 8], [-23, 8], [-18, 4])
ellipse(gold, -33, 3, 1.5, 1.5, 8)
for (const offset of [5, 34]) {
  const x = offset,
    y = offset === 5 ? 1 : -3
  const path = (...a: number[][]) => a.map(([u, v]) => [x + u, y + v])
  const legs = [
    [-7, 1, -11, 6, -17, 6],
    [-5, 1, -3, 5, -7, 10],
    [4, 0, 10, 0, 14, 4],
    [5, 0, 10, 5, 8, 8],
  ]
  legs.forEach(([a, b, c, d, e, f], i) =>
    line(i % 2 ? orange : fur, 1.55, 1, ...path([a, b], [c, d], [e, f])),
  )
  ellipse(cream, x - 9, y - 3, 2.5, 1.5, 2)
  ellipse(orange, x - 1, y - 1, 8.8, 4, 3, 2)
  part(fur, 4, 2, ...path([-8, -3], [-2, -3], [4, -4], [8, -11], [11, -8], [7, 0], [4, 2], [-5, 0]))
  ellipse(fur, x + 10, y - 9, 4.4, 2.6, 4)
  line(cream, 1.7, 4, ...path([7, -4], [6, -1]))
  line(red, 1.6, 6, ...path([5, -7], [10, -5]))
  ellipse(gold, x + 8, y - 4, 1, 1, 7)
  line('#ffcc78', 1.2, 4, ...path([9, -11], [5, -14], [4, -18]))
  line('#ffcc78', 1.1, 4, ...path([7, -13], [7, -17], [9, -19]))
  line('#ffcc78', 1, 4, ...path([5, -15], [2, -16], [1, -18]))
  ellipse('#493020', x + 11, y - 9.5, 0.7, 0.7, 6)
  ellipse(
    offset === 34 ? '#ff2347' : '#86341d',
    x + 14,
    y - 9,
    offset === 34 ? 2.4 : 1.3,
    offset === 34 ? 2.2 : 1.3,
    7,
  )
}
// Each enamel panel is extruded and then batched into one geometry with vertex colors.
export function buildSleigh() {
  const positions: number[] = [],
    colors: number[] = []
  for (const { path, z, depth, color } of pieces) {
    const shape = new T.Shape(path.map(([x, y]) => new T.Vector2(x, -y)))
    const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
    const pos = geo.getAttribute('position'),
      norm = geo.getAttribute('normal'),
      c = new T.Color(color)
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i) + z)
      const k = norm.getZ(i) > 0.5 ? 1 : 0.48
      colors.push(c.r * k, c.g * k, c.b * k)
    }
    geo.dispose()
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
}
export type SleighPose = Point & { scale: number; dir: number; angle: number; visible: boolean }
export function pose(
  frame: FlightFrame,
  project: Projection,
  r: number,
  w: number,
  mode: number,
  time: number,
): SleighPose {
  const p = project(frame.pos)
  const dir3 = frame.arc.curve.getTangent(frame.progress)
  const q = project(frame.pos.clone().addScaledVector(dir3, 0.01))
  const dir = q.x >= p.x ? 1 : -1
  const angle = Math.max(-0.66, Math.min(0.66, Math.atan2(q.y - p.y, Math.abs(q.x - p.x)))) * dir
  return {
    ...p,
    angle,
    dir,
    scale: (mode === 1 ? 1.76 : 1) * Math.max(0.61, Math.min(1.36, r / 300, w / 435)),
    y: p.y + 2.2 * Math.sin(time * 2.4),
    visible: p.z > 0 || frame.pos.lengthSq() - p.z * p.z > 1.005,
  }
}
export function drawFlatSleigh(ctx: CanvasRenderingContext2D, s: SleighPose) {
  ctx.save()
  ctx.translate(s.x, s.y)
  ctx.rotate(s.angle)
  ctx.scale(s.dir * s.scale, s.scale)
  for (const p of pieces) {
    ctx.beginPath()
    for (const xy of p.path) ctx.lineTo(xy[0], xy[1])
    ctx.closePath()
    ctx.fillStyle = p.color
    ctx.fill()
  }
  ctx.restore()
}
const rng = makeRandom(824334)
const dust = Array.from({ length: 182 }, () => [rng(), rng() - 0.5, rng(), rng()])
export function drawContrail(
  ctx: CanvasRenderingContext2D,
  s: SleighPose,
  frame: FlightFrame,
  project: Projection,
  t: number,
) {
  const sc = s.scale
  ctx.save()
  ctx.translate(s.x, s.y)
  ctx.rotate(s.angle)
  ctx.scale(sc * s.dir, sc)
  const glow = ctx.createRadialGradient(48, -12, 0, 48, -12, 16)
  glow.addColorStop(0, '#fff')
  glow.addColorStop(0.15, '#ff1938')
  glow.addColorStop(0.5, '#fa244961')
  glow.addColorStop(1, '#fa244900')
  ctx.fillStyle = glow
  ctx.fillRect(29, -30, 38, 35)
  ctx.restore()
  const back = project(frame.arc.curve.getPoint(Math.max(0, frame.progress - 0.53)))
  const len = Math.max(10, Math.min(207 * sc, Math.hypot(s.x - back.x, s.y - back.y) * 0.91))
  const angle = s.angle
  const tailX = s.x - sc * s.dir * 46 * Math.cos(angle),
    tailY = s.y - sc * s.dir * 46 * Math.sin(angle)
  const points = Array.from({ length: 28 }, (_, i) => {
    const k = i / 27
    const proj = project(
      frame.arc.curve.getPoint(Math.max(0, frame.progress - k * Math.min(0.52, frame.progress))),
    )
    const dist = Math.max(1, Math.hypot(proj.x - s.x, proj.y - s.y))
    const x = (proj.x - s.x) / dist,
      y = (proj.y - s.y) / dist
    return {
      x: tailX + (x * k + (1 - k) * -s.dir * Math.cos(angle)) * len * k,
      y: tailY + (y * k + (1 - k) * -s.dir * Math.sin(angle)) * len * k,
    }
  })
  ctx.save()
  const gold = ctx.createLinearGradient(tailX, tailY, points[27].x, points[27].y)
  gold.addColorStop(0, '#fff6b8')
  gold.addColorStop(0.3, '#fbbf24cc')
  gold.addColorStop(1, '#ffac1100')
  ctx.strokeStyle = gold
  ctx.lineCap = 'round'
  ctx.shadowColor = '#ffae10'
  ctx.shadowBlur = 7
  ctx.beginPath()
  points.forEach((p) => ctx.lineTo(p.x, p.y))
  ctx.lineWidth = 2 * sc
  ctx.stroke()
  ctx.globalAlpha = 0.26
  ctx.lineWidth = 7 * sc
  ctx.stroke()
  ctx.shadowBlur = 0
  for (const [phase, dy, v, b] of dust) {
    const k = (phase + t * (0.18 + v * 0.28)) % 1
    const p = points[Math.floor(k * 27)]
    const x = p.x + (b - 0.5) * 10 * sc,
      y = p.y + dy * (16 + 34 * k) * sc
    ctx.globalAlpha = (1 - k) * (0.56 + v * 0.44)
    ctx.fillStyle = b > 0.48 ? '#ffd04b' : '#fff6d4'
    const radius = (b * 1.48 + 0.38) * sc
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, TAU)
    ctx.fill()
    if (v > 0.86) {
      ctx.fillRect(x - 3 * sc, y - 0.4, 6 * sc, 0.85)
      ctx.fillRect(x - 0.4, y - 3 * sc, 0.85, 6 * sc)
    }
  }
  ctx.restore()
}
export function sleighBadgeLabel(locale: Locale) {
  return getMessages(locale).content.stage.sleigh
}

export function sleighBadge(
  ctx: CanvasRenderingContext2D,
  s: SleighPose,
  w: number,
  locale: Locale = 'en',
) {
  if (!s.visible) return
  ctx.save()
  const x = Math.round(s.x),
    y = Math.round(s.y - 38 * s.scale - (w > 540 ? 6 : 9))
  ctx.font =
    locale === 'zh' ? '600 10px "Noto Sans SC", sans-serif' : '600 10px "JetBrains Mono"'
  const label = sleighBadgeLabel(locale)
  if (w < 620) {
    ctx.translate(x, y)
    ctx.scale(0.83, 0.83)
    ctx.translate(-x, -y)
  }
  const width = ctx.measureText(label).width + 26
  ctx.fillStyle = 'rgba(37,12,26,.94)'
  ctx.strokeStyle = '#fa4562'
  ctx.lineWidth = 0.95
  ctx.beginPath()
  ctx.roundRect(x - width / 2, y - 10, width, 20, 5)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#ff4664'
  ctx.shadowColor = '#ff284c'
  ctx.shadowBlur = 5
  ctx.beginPath()
  ctx.arc(x - width / 2 + 10, y, 2.65, 0, TAU)
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.fillStyle = '#ffbdc8'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, x - width / 2 + 18, y + 0.4)
  ctx.restore()
}
