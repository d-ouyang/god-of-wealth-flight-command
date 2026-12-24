import { useEffect, useRef, useState } from 'react'
import { getMessages } from '../i18n/messages'
import type { Locale } from '../i18n/locale'
import geography from '../globe/geography.json'

const RADAR_SECTORS = [
  { lat: 31, lng: 121, longitudeSpan: 120, latitudeScale: 0.73 },
  { lat: 45, lng: -40, longitudeSpan: 120, latitudeScale: 0.73 },
  { lat: 20, lng: 0, longitudeSpan: 360, latitudeScale: 0.73 },
] as const

const RADAR_RANGES = [500, 1000, 2000] as const

const tau = Math.PI * 2
const contacts = [
  [-0.59, -0.41, 2.1],
  [-0.42, -0.52, 1.1],
  [0.17, -0.73, 1.55],
  [0.51, -0.24, 2.1],
  [0.7, 0.29, 1.25],
  [0.29, 0.55, 2.05],
  [-0.31, 0.29, 1.7],
  [-0.68, 0.24, 1.1],
  [-0.14, -0.28, 1.05],
] as const

type Surface = CanvasRenderingContext2D

function ring(ctx: Surface, x: number, y: number, r: number) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, tau)
}

export function radarSector(index = 0) {
  return RADAR_SECTORS[index] ?? RADAR_SECTORS[0]
}

export function radarRange(index = 0) {
  const nm = RADAR_RANGES[index] ?? RADAR_RANGES[0]
  return { nm, label: `${nm} NM`, rings: (nm / 500) * 4 }
}

export function radarMapOffset(index = 0) {
  const sector = radarSector(index)
  return {
    x: (-4096 * 4 * sector.lng) / 360,
    y: (-4096 * 4 * (90 + sector.lat)) / 360,
  }
}

function coastlines(ctx: Surface, w: number, h: number, sectorIndex: number) {
  // Isolate the selected sector of the same vector map as the globe.
  // Rasterizing at the phosphor pitch keeps the coastlines visible but quiet.
  const sector = radarSector(sectorIndex)
  const mask = document.createElement('canvas')
  const pitch = 3
  mask.width = Math.ceil(w / pitch)
  mask.height = Math.ceil(h / pitch)
  const m = mask.getContext('2d', { willReadFrequently: true })!
  m.translate(mask.width / 2, mask.height / 2)
  const factor = mask.width / ((4096 * 4 * sector.longitudeSpan) / 360)
  m.scale(factor, factor / sector.latitudeScale)
  const offset = radarMapOffset(sectorIndex)
  m.translate(offset.x, offset.y)
  m.fill(new Path2D(geography.land), 'evenodd')
  m.globalCompositeOperation = 'destination-out'
  m.fill(new Path2D(geography.lakes), 'evenodd')
  const land = m.getImageData(0, 0, mask.width, mask.height).data
  ctx.fillStyle = '#57efae'
  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      const a = land[(y * mask.width + x) * 4 + 3]
      if (!a) continue
      ctx.globalAlpha = a > 230 ? 0.3 : 0.42 * (a / 230)
      ctx.fillRect(x * pitch, y * pitch, 1.05, 1.05)
    }
  }
  ctx.globalAlpha = 1
}

function drawPlate(
  ctx: Surface,
  w: number,
  h: number,
  r: number,
  locale: Locale,
  rangeIndex: number,
  sectorIndex: number,
) {
  const hud = getMessages(locale).content.hud
  const range = radarRange(rangeIndex)
  const rangeLabel = hud.rangeOptions[rangeIndex] ?? range.label
  const cx = w / 2,
    cy = h / 2
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(cx, cy))
  bg.addColorStop(0, '#073226')
  bg.addColorStop(0.52, '#042019')
  bg.addColorStop(1, '#020f10')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  coastlines(ctx, w, h, sectorIndex)
  ctx.save()
  ctx.translate(cx, cy)
  ctx.lineWidth = 0.65
  ctx.strokeStyle = 'rgba(70,239,167,.145)'
  ctx.beginPath()
  const pitch = r / range.rings
  for (let i = 1; i * pitch < Math.max(cx, cy); i++) {
    for (const sign of [-1, 1]) {
      const k = sign * i * pitch
      ctx.moveTo(k, -cy)
      ctx.lineTo(k, cy)
      ctx.moveTo(-cx, k)
      ctx.lineTo(cx, k)
    }
  }
  ctx.stroke()
  ctx.setLineDash([3, 3])
  ctx.strokeStyle = 'rgba(87,245,177,.52)'
  ctx.lineWidth = 0.8
  ctx.beginPath()
  ctx.moveTo(-r, 0)
  ctx.lineTo(r, 0)
  ctx.moveTo(0, -r)
  ctx.lineTo(0, r)
  ctx.stroke()
  ctx.setLineDash([])
  for (let j = 1; j <= range.rings; j++) {
    ring(ctx, 0, 0, j * pitch)
    ctx.strokeStyle = j === range.rings ? '#39e59dba' : '#36d49483'
    ctx.lineWidth = j === range.rings ? 1 : 0.75
    ctx.stroke()
  }
  // Calibrated bezel ticks at three-degree intervals.
  for (let i = 0; i < 120; i++) {
    const angle = (i * tau) / 120
    const major = i % 10 === 0
    const length = major ? 5.5 : i % 5 === 0 ? 3.8 : 2
    ctx.strokeStyle = major ? '#6df9bcda' : '#48d69791'
    ctx.lineWidth = major ? 1 : 0.75
    const x = Math.cos(angle),
      y = Math.sin(angle)
    ctx.beginPath()
    ctx.moveTo(x * (r - length), y * (r - length))
    ctx.lineTo(x * r, y * r)
    ctx.stroke()
  }
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#88f9c0'
  const size = h < 130 ? 8 : 10
  ctx.font = `500 ${size}px ${locale === 'zh' ? '"Noto Sans SC", sans-serif' : '"JetBrains Mono", monospace'}`
  const offset = r + (h < 130 ? 7 : 9.5)
  ctx.fillText(hud.north, 0, -offset)
  ctx.fillText(hud.east, offset, 0)
  ctx.fillText(hud.south, 0, offset)
  ctx.fillText(hud.west, -offset, 0)
  ctx.restore()
  if (w > 115) {
    ctx.fillStyle = '#59c69c'
    ctx.textBaseline = 'bottom'
    ctx.font = `500 ${size}px "JetBrains Mono", monospace`
    ctx.fillText(rangeLabel, 9, h - 7)
    for (let i = 0; i < 5; i++) {
      const bar = 2 + i * 2
      ctx.fillStyle = i === 4 ? '#25735c' : '#40e499'
      ctx.fillRect(w - 27 + 4 * i, 18 - bar, 2.2, bar)
    }
  }
}

function signal(ctx: Surface, x: number, y: number, radius: number, red = false) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 4.8)
  const rgb = red ? '255,36,76' : '34,255,149'
  glow.addColorStop(0, `rgba(${rgb},.95)`)
  glow.addColorStop(0.3, `rgba(${rgb},.45)`)
  glow.addColorStop(0.68, `rgba(${rgb},.11)`)
  glow.addColorStop(1, `rgba(${rgb},0)`)
  ctx.fillStyle = glow
  ctx.fillRect(x - radius * 5, y - radius * 5, radius * 10, radius * 10)
  ring(ctx, x, y, radius)
  ctx.fillStyle = red ? '#ff425d' : '#8affbb'
  ctx.fill()
  if (red) {
    ring(ctx, x, y, radius * 0.48)
    ctx.fillStyle = '#ffd9d6'
    ctx.fill()
  }
}

function drawSweep(ctx: Surface, r: number, time: number) {
  const angle = (time * tau) / 5.8 - 0.61
  ctx.save()
  ctx.rotate(angle)
  const sweep = ctx.createConicGradient(-1.48, 0, 0)
  for (const [position, opacity] of [
    [0, 0],
    [0.08, 0.035],
    [0.16, 0.18],
    [0.22, 0.41],
    [1.48 / tau, 0.71],
    [0.236, 0],
  ]) {
    sweep.addColorStop(position, `rgba(20,255,141,${opacity})`)
  }
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.arc(0, 0, r - 0.5, -1.48, 0)
  ctx.closePath()
  ctx.fillStyle = sweep
  ctx.fill()
  ctx.strokeStyle = '#72ffb3'
  ctx.shadowColor = '#00ff92'
  ctx.shadowBlur = 6
  ctx.lineWidth = 1.35
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(r, 0)
  ctx.stroke()
  ctx.restore()

  for (let i = 0; i < contacts.length; i++) {
    const [east, south, radius] = contacts[i]
    const x = (east + Math.sin(time * 0.12 + i) * 0.036) * r
    const y = (south + Math.cos(time * 0.17 + i) * 0.036) * r
    const age = (angle - Math.atan2(y, x) + tau) % tau
    const echo = Math.exp(-age * 1.55)
    ctx.globalAlpha = 0.7 + 0.3 * echo
    signal(ctx, x, y, (radius + echo * 0.8) * Math.min(1, r / 55))
  }
  ctx.globalAlpha = 1
  const pulse = (time * 0.65 + 0.27) % 1
  ring(ctx, 0, 0, 5 + 9 * pulse)
  ctx.strokeStyle = `rgba(255,73,99,${0.9 - 0.9 * pulse})`
  ctx.lineWidth = 1
  ctx.stroke()
  signal(ctx, 0, 0, Math.min(3.3, r / 13), true)
}

export function CrtRadarScope({ reduced, locale }: { reduced: boolean; locale: Locale }) {
  const hud = getMessages(locale).content.hud
  const [rangeIndex, setRangeIndex] = useState(0)
  const [sectorIndex, setSectorIndex] = useState(0)
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d', { alpha: false })!
    const plate = document.createElement('canvas')
    const base = plate.getContext('2d', { alpha: false })!
    let w = 0,
      h = 0,
      radius = 0,
      last = 0,
      frame = 0
    let disposed = false
    const start = performance.now()
    function draw(now: number) {
      ctx.drawImage(plate, 0, 0, w, h)
      ctx.save()
      ctx.translate(w / 2, h / 2)
      // A pending frame can carry a timestamp from before this scope was mounted.
      const elapsed = Math.max(0, now - start) / 1000
      drawSweep(ctx, radius, reduced ? 0 : elapsed)
      ctx.restore()
      ctx.fillStyle = 'rgba(0,10,10,.115)'
      for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 0.85)
    }
    function animate(now: number) {
      if (now - last >= 1000 / 40 && radius > 0) {
        draw(now)
        last = now
      }
      frame = requestAnimationFrame(animate)
    }
    function resize() {
      if (disposed) return
      w = canvas.clientWidth
      h = canvas.clientHeight
      radius = Math.min(w, h) / 2 - (h < 130 ? 12 : 16)
      if (radius < 8) {
        radius = 0
        return
      }
      const scale = 2
      canvas.width = plate.width = w * scale
      canvas.height = plate.height = h * scale
      base.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      drawPlate(base, w, h, radius, locale, rangeIndex, sectorIndex)
      draw(performance.now())
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    document.fonts.ready.then(resize)
    if (!reduced) frame = requestAnimationFrame(animate)
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [reduced, locale, rangeIndex, sectorIndex])

  return (
    <div className="radar-controls-root">
      <div className="radar-canvas-wrap">
        <canvas
          ref={ref}
          role="img"
          aria-label={hud.radar}
          style={{ display: 'block', width: '100%', height: '100%' }}
        />
      </div>
      <div className="radar-controls">
        <div className="radar-controls-row" role="group">
          {hud.rangeOptions.map((label, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={rangeIndex === index}
              onClick={() => setRangeIndex(index)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="radar-controls-row" role="group">
          {hud.sectors.map((label, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={sectorIndex === index}
              onClick={() => setSectorIndex(index)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
