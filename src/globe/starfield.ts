import { makeRandom, TAU } from './math'
export function starfield(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h)
  const rand = makeRandom(24687)
  const wash = ctx.createRadialGradient(w * 0.5, h * 0.42, 12, w * 0.5, h * 0.48, Math.max(w, h) * 0.67)
  wash.addColorStop(0, '#0a223e')
  wash.addColorStop(0.48, '#07182c')
  wash.addColorStop(0.77, '#040d19')
  wash.addColorStop(1, '#030912')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < (w * h) / 395; i++) {
    const x = rand() * w,
      y = rand() * h,
      b = rand() ** 5
    const r = 0.27 + b * 0.87
    const rgb = rand() > 0.68 ? '114,186,255' : rand() > 0.94 ? '255,217,141' : '213,234,255'
    if (b > 0.79) {
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r * 3.5)
      gradient.addColorStop(0, `rgba(${rgb},.3)`)
      gradient.addColorStop(1, `rgba(${rgb},0)`)
      ctx.fillStyle = gradient
      ctx.fillRect(x - r * 3.5, y - r * 3.5, r * 10, r * 10)
    }
    ctx.beginPath()
    ctx.arc(x, y, r, 0, TAU)
    ctx.fillStyle = `rgba(${rgb},${0.165 + b * 0.54 + rand() * 0.13})`
    ctx.fill()
    if (b > 0.98) {
      ctx.strokeStyle = `rgba(${rgb},.46)`
      ctx.lineWidth = 0.55
      ctx.beginPath()
      ctx.moveTo(x - 3, y)
      ctx.lineTo(x + 3, y)
      ctx.moveTo(x, y - 4)
      ctx.lineTo(x, y + 4)
      ctx.stroke()
    }
  }
}
export function drawOrbit(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save()
  ctx.translate(x, y)
  const halo = ctx.createRadialGradient(0, 0, r * 0.995, 0, 0, r * 1.235)
  halo.addColorStop(0, 'rgba(46,146,255,.22)')
  halo.addColorStop(0.22, 'rgba(43,132,243,.09)')
  halo.addColorStop(1, 'rgba(43,132,243,0)')
  ctx.fillStyle = halo
  ctx.fillRect(-r * 1.25, -r * 1.25, r * 2.5, r * 2.5)
  ctx.strokeStyle = 'rgba(111,182,231,.2)'
  ctx.lineWidth = 0.8
  ctx.beginPath()
  ctx.arc(0, 0, r + 18, 0, TAU)
  ctx.stroke()
  ctx.beginPath()
  for (let i = 0; i < 240; i++) {
    const a = (TAU * i) / 240,
      size = i % 20 === 0 ? 9 : i % 5 === 0 ? 5 : 2
    const v = r + 18
    ctx.moveTo(v * Math.cos(a), v * Math.sin(a))
    ctx.lineTo((v + size) * Math.cos(a), (v + size) * Math.sin(a))
  }
  ctx.stroke()
  ctx.restore()
}
