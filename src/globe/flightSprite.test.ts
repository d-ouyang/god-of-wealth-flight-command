import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { drawFlightSprite, flightSpriteBox } from './flightSprite'

const spriteFile = readFileSync(resolve(process.cwd(), 'src/assets/caishen-flight.png'))

describe('flight sprite', () => {
  it('keeps the local asset within the size and resolution budget', () => {
    expect(spriteFile.subarray(0, 8)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    )
    const width = spriteFile.readUInt32BE(16)
    const height = spriteFile.readUInt32BE(20)
    expect(Math.max(width, height)).toBeGreaterThanOrEqual(256)
    expect(Math.max(width, height)).toBeLessThanOrEqual(320)
    expect(spriteFile.byteLength).toBeLessThan(180 * 1024)
  })

  it('keeps the existing flight sprite draw size', () => {
    expect(flightSpriteBox.h).toBe(58)
    expect(flightSpriteBox.w).toBeGreaterThan(50)
    expect(flightSpriteBox.w).toBeLessThan(70)
  })

  it('draws the sprite with the current pose transform', () => {
    const drawImage = vi.fn()
    const ctx = {
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      scale: vi.fn(),
      drawImage,
      imageSmoothingQuality: 'high',
    } as unknown as CanvasRenderingContext2D
    const image = { width: 342, height: 174 } as CanvasImageSource
    drawFlightSprite(ctx, { x: 20, y: 30, angle: 0.2, dir: -1, scale: 1.5 }, image)
    expect(ctx.translate).toHaveBeenCalledWith(20, 30)
    expect(ctx.rotate).toHaveBeenCalledWith(0.2)
    expect(ctx.scale).toHaveBeenCalledWith(-1.5, 1.5)
    expect(drawImage).toHaveBeenCalledWith(
      image,
      flightSpriteBox.x,
      flightSpriteBox.y,
      flightSpriteBox.w,
      flightSpriteBox.h,
    )
  })
})
