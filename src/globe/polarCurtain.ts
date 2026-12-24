import { locationVector, type Projection, TAU } from './math'
import { auroraPalette } from './visualPalette'

const ribbons = Array.from({ length: 288 }, (_, i) => {
  const a = (TAU * i) / 288,
    lat = 71.5 + Math.sin(a * 3) * 2.7 + Math.sin(a * 6) * 1.4
  const p = locationVector({ lat, lng: (i * 360) / 288 })
  return { p, top: p.clone().multiplyScalar(1.094 + 0.023 * Math.sin(a * 13)), a }
})

// Project a translucent moving veil over the GLSL crown, also visible in Canvas mode.
export function polarCurtain(
  ctx: CanvasRenderingContext2D,
  project: Projection,
  time: number,
  ratio: number,
) {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineWidth = Math.max(0.9, 2 * ratio)
  ctx.lineCap = 'round'
  for (const { p, top, a } of ribbons) {
    const from = project(p),
      to = project(top)
    if (from.z < 0.05) continue
    const f =
      0.52 +
      0.23 * Math.sin(a * 9 + time * 0.66) +
      0.17 * Math.sin(a * 21 - time * 0.54) +
      0.08 * Math.cos(a * 73 + time)
    if (f < 0.27) continue
    ctx.globalAlpha = f * f * 0.25
    const g = ctx.createLinearGradient(from.x, from.y, to.x, to.y)
    g.addColorStop(0, `${auroraPalette.crimson}00`)
    g.addColorStop(0.29, auroraPalette.crimson)
    g.addColorStop(0.62, auroraPalette.ochre)
    g.addColorStop(0.84, auroraPalette.lightGold)
    g.addColorStop(1, `${auroraPalette.gold}00`)
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x, to.y)
    ctx.strokeStyle = g
    ctx.stroke()
  }
  ctx.restore()
}
