import { clamp, makeRandom, type Point, type Projection, TAU } from './math'
import { fitStageLabel } from './canvasTextFit'
import type { FlightFrame } from './flightArcs'
import type { Locale } from '../i18n/locale'
import { getMessages } from '../i18n/messages'

export type FlightPose = Point & { scale: number; dir: number; angle: number; visible: boolean }

/** Keeps the God of Wealth proportional to the arc between two waypoints. */
export function flightScale(mode: number, r: number, w: number): number {
  return (mode === 1 ? 1.45 : 0.9) * Math.max(0.58, Math.min(1.05, r / 300, w / 435))
}

export function pose(
  frame: FlightFrame,
  project: Projection,
  r: number,
  w: number,
  mode: number,
  time: number,
): FlightPose {
  const p = project(frame.pos)
  const dir3 = frame.arc.curve.getTangent(frame.progress)
  const q = project(frame.pos.clone().addScaledVector(dir3, 0.01))
  const dir = q.x >= p.x ? 1 : -1
  const angle = Math.max(-0.66, Math.min(0.66, Math.atan2(q.y - p.y, Math.abs(q.x - p.x)))) * dir
  return {
    ...p,
    angle,
    dir,
    scale: flightScale(mode, r, w),
    y: p.y + 2.2 * Math.sin(time * 2.4),
    visible: p.z > 0 || frame.pos.lengthSq() - p.z * p.z > 1.005,
  }
}

const rng = makeRandom(824334)
const dust = Array.from({ length: 182 }, () => [rng(), rng() - 0.5, rng(), rng()])
export function drawContrail(
  ctx: CanvasRenderingContext2D,
  s: FlightPose,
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

export function flightBadgeLabel(locale: Locale) {
  return getMessages(locale).content.stage.callsign
}

export function flightBadge(
  ctx: CanvasRenderingContext2D,
  s: FlightPose,
  w: number,
  locale: Locale = 'en',
) {
  if (!s.visible) return
  ctx.save()
  const y = Math.round(s.y - 38 * s.scale - (w > 540 ? 6 : 9))
  const family = locale === 'zh' ? '"Noto Sans SC", sans-serif' : '"JetBrains Mono"'
  ctx.font = `600 10px ${family}`
  const measure = (text: string) => ctx.measureText(text).width
  const layout = fitStageLabel(flightBadgeLabel(locale), w, measure, {
    base: 10,
    min: 7,
    padding: 26,
  })
  ctx.font = `600 ${layout.fontSize}px ${family}`
  const x = clamp(Math.round(s.x), layout.width / 2 + 8, w - layout.width / 2 - 8)
  const width = layout.width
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
  ctx.fillText(layout.text, x - width / 2 + 18, y + 0.4)
  ctx.restore()
}
