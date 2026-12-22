import { clamp, DEG, type Geo, TAU } from './math'

// Orthographic inverse mapping works at arbitrary latitudes, including a true polar projection.
export class CanvasEarth {
  private cache = document.createElement('canvas')
  private source: Uint8ClampedArray
  private sw: number
  private sh: number
  private key = ''
  constructor(canvas: HTMLCanvasElement) {
    this.sw = canvas.width
    this.sh = canvas.height
    this.source = canvas.getContext('2d')!.getImageData(0, 0, this.sw, this.sh).data
  }
  render(ctx: CanvasRenderingContext2D, w: number, h: number, r: number, view: Geo, moving: boolean) {
    const size = Math.min(moving ? 520 : 1450, Math.ceil(r * 2 * (moving ? 1 : 1.5)))
    const key = [view.lat.toFixed(2), view.lng.toFixed(2), size].join()
    if (key !== this.key) {
      this.key = key
      this.cache.width = this.cache.height = size
      const dc = this.cache.getContext('2d')!
      const image = dc.createImageData(size, size)
      const dst = image.data,
        src = this.source,
        lat = view.lat * DEG
      const ca = Math.cos(lat),
        sa = Math.sin(lat),
        center = size / 2
      for (let j = 0; j < size; j++) {
        const y = (center - j - 0.5) / center
        const limit = Math.sqrt(Math.max(0, 1 - y * y))
        for (let i = Math.ceil(center * (1 - limit) - 0.5); i < center * (1 + limit) - 0.5; i++) {
          const x = (i + 0.5 - center) / center
          const z = Math.sqrt(Math.max(0, 1 - x * x - y * y))
          const lon = Math.atan2(x, z * ca - y * sa) + view.lng * DEG
          const phi = Math.asin(clamp(y * ca + z * sa, -1, 1))
          const u = (lon / TAU + 1.5) % 1,
            v = clamp(0.5 - phi / Math.PI, 0, 0.999999)
          const p = (Math.floor(u * this.sw) + Math.floor(v * this.sh) * this.sw) * 4
          const a = (i + j * size) * 4
          const f = 1 - z,
            edge = f ** 4,
            rim = f ** 13
          dst[a] = src[p] + 11 * edge + 83 * rim
          dst[a + 1] = src[p + 1] + 11 * f + 78 * edge + 160 * rim
          dst[a + 2] = src[p + 2] + 25 * f + 165 * edge + 225 * rim
          dst[a + 3] = 255
        }
      }
      dc.putImageData(image, 0, 0)
    }
    ctx.clearRect(0, 0, w, h)
    ctx.save()
    ctx.shadowColor = '#469fff'
    ctx.shadowBlur = 18
    ctx.drawImage(this.cache, w / 2 - r, h / 2 - r, r * 2, r * 2)
    ctx.restore()
  }
}
