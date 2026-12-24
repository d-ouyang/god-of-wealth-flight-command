import spriteUrl from '../assets/caishen-flight.png'
import type { FlightPose } from './flightBuilder'

export const flightSpriteSrc = spriteUrl

export const flightSpriteBox = { x: -28, y: -29, w: 56, h: 58 }

export function loadFlightSprite() {
  const image = new Image()
  image.src = flightSpriteSrc
  return image
}

export function drawFlightSprite(
  ctx: CanvasRenderingContext2D,
  s: Pick<FlightPose, 'x' | 'y' | 'angle' | 'dir' | 'scale'>,
  image: CanvasImageSource,
) {
  ctx.save()
  ctx.translate(s.x, s.y)
  ctx.rotate(s.angle)
  ctx.scale(s.dir * s.scale, s.scale)
  ctx.imageSmoothingQuality = 'high'
  const { x, y, w, h } = flightSpriteBox
  ctx.drawImage(image, x, y, w, h)
  ctx.restore()
}
