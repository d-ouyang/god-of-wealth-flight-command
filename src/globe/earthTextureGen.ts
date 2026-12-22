import geography from './geography.json'
import { urbanLights } from './urbanLights'

const width = 4096,
  height = 2048
let cached: HTMLCanvasElement | undefined

// A periodic fractal height field. Tile the high frequencies and use a larger
// wavelength for the continental variation so there is no visible grid seam.
function elevation(random: () => number) {
  const size = 512
  const field = new Float32Array(size * size)
  let gain = 1
  for (let scale = 64; scale; scale >>= 1) {
    const n = size / scale
    const sample = Float32Array.from({ length: n * n }, () => (random() - 0.5) * gain)
    for (let y = 0; y < size; y++) {
      const fy = y / scale,
        a = (fy | 0) * n,
        b = (a + n) % sample.length
      const v = fy - (fy | 0)
      for (let x = 0; x < size; x++) {
        const fx = x / scale,
          j = fx | 0,
          k = (j + 1) % n
        const u = fx - j
        field[y * size + x] +=
          (sample[a + j] * (1 - u) + sample[a + k] * u) * (1 - v) +
          (sample[b + j] * (1 - u) + sample[b + k] * u) * v
      }
    }
    gain *= 0.73
  }
  return field
}

// Coastlines, inland water and boundaries are simplified Natural Earth
// public-domain vectors in quarter-pixel equirectangular coordinates.
function geographyMask(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.scale(0.25, 0.25)
  const land = new Path2D(geography.land)
  const lakes = new Path2D(geography.lakes)
  const boundaries = new Path2D(geography.borders)
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, width * 4, height * 4)
  ctx.fillStyle = '#f00'
  ctx.fill(land, 'evenodd')
  ctx.fillStyle = '#000'
  ctx.fill(lakes, 'evenodd')
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#0000ad'
  ctx.lineWidth = 3.2
  ctx.stroke(boundaries)
  for (const [w, strength] of [
    [28, 21],
    [11, 38],
    [4.3, 174],
  ]) {
    ctx.lineWidth = w
    ctx.strokeStyle = `rgb(0,${strength},0)`
    ctx.stroke(land)
    ctx.stroke(lakes)
  }
  ctx.restore()
  return ctx.getImageData(0, 0, width, height)
}

function graticule(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.beginPath()
  for (let j = 0; j < 24; j++) {
    const x = (j * width) / 24
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
  }
  for (let j = 1; j < 12; j++) {
    const y = (j * width) / 24
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
  }
  ctx.strokeStyle = 'rgba(99,177,235,.24)'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.restore()
}

export function createEarthCanvas(): HTMLCanvasElement {
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true })!
  const image = geographyMask(ctx)
  const pixels = image.data
  let seed = 0x810e5aa
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const noise = elevation(random)
  const polarX = Float32Array.from({ length: width }, (_, i) => Math.cos((i * Math.PI * 2) / width))
  const polarY = Float32Array.from({ length: width }, (_, i) => Math.sin((i * Math.PI * 2) / width))
  const lights = urbanLights(geography.settlements, random)
  for (let y = 0; y < height; y++) {
    const latitude = Math.abs(y - 1024) / 1024
    const polar = (latitude - 0.8) * 7
    const sea = 1 + latitude * 0.24
    const row = (y & 511) * 512
    const largeRow = ((y >> 2) & 511) * 512
    for (let x = 0; x < width; x++) {
      const idx = y * width + x,
        p = idx * 4
      const land = pixels[p] / 255,
        coast = pixels[p + 1] / 255,
        border = pixels[p + 2] / 255
      const i = row + (x & 511)
      const small = noise[i],
        large = noise[largeRow + ((x >> 2) & 511)]
      const level = small * 0.6 + large * 0.4
      const relief = (small - noise[(i - 513) & 262143]) * 3.8 + level * 0.45
      let ice = Math.min(1, Math.max(0, polar + level * 0.7)) * (0.2 + 0.8 * land)
      if (y < 220) {
        // Sample polar relief in a tangent plane so the ice has no longitude seam.
        const px = Math.round(256 + polarX[x] * y),
          py = Math.round(256 + polarY[x] * y)
        const n = noise[px + py * 512] * 0.64 + noise[((px * 5) & 511) + ((py * 5) & 511) * 512] * 0.36
        const drift = Math.min(1, Math.max(0, (121 - y + n * 80) / 49))
        ice = Math.max(ice, (0.43 + n * 0.65) * drift)
      }
      const ocean = (sea + level * 0.34) * (1 - land)
      const terrain = (1 + relief * 0.44) * land
      const edge = coast + border * 0.38
      const light = lights[idx] * land
      const core = light / (1 + light * 0.0028)
      pixels[p] = 4 * ocean + 15 * terrain + 15 * edge + 53 * ice + core * 1.77
      pixels[p + 1] = 18 * ocean + 43 * terrain + 58 * edge + 73 * ice + core * 0.96
      pixels[p + 2] =
        43 * ocean + 74 * terrain + 89 * edge + 84 * ice + core * 0.16 + Math.max(0, core - 244) * 0.64
    }
  }
  ctx.putImageData(image, 0, 0)
  graticule(ctx)
  cached = canvas
  return canvas
}
