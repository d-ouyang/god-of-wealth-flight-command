import type { Locale } from '../i18n/locale'
import { getMessages } from '../i18n/messages'
import { localizeCity } from '../data/worldCities'
import { wrapCertificateText } from '../globe/canvasTextFit'
import type { Priority } from '../store/flightStore'
import { recentDeliveries, type MissionStats } from '../store/missionStats'
import { getMissionStats } from '../store/missionStatsStore'
import { coordinates } from './certificate'

export const posterWidth = 1080
export const posterHeight = 1920

const tau = Math.PI * 2
const gold = '#F5C451'
const bright = '#FBBF24'
const deepRed = '#8C2F39'
const ivory = '#FFF7E6'
const muted = '#E3C58A'

type Paint = CanvasRenderingContext2D

function star(ctx: Paint, x: number, y: number, radius: number, color: string, points = 4) {
  ctx.beginPath()
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI / 2
    const r = i % 2 ? radius * 0.3 : radius
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}

function line(ctx: Paint, x: number, y: number, x2: number, y2: number, color: string, width = 1) {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x2, y2)
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke()
}

/** A stylised gold ingot built entirely from canvas paths. */
function ingot(ctx: Paint, x: number, y: number, size: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  const foil = ctx.createLinearGradient(-110, -40, 110, 50)
  foil.addColorStop(0, '#A96F1D')
  foil.addColorStop(0.28, '#F9DE95')
  foil.addColorStop(0.58, '#E0AC42')
  foil.addColorStop(0.82, '#FFE9A8')
  foil.addColorStop(1, '#9A6118')
  ctx.beginPath()
  ctx.moveTo(-118, 14)
  ctx.quadraticCurveTo(-108, -10, -72, -12)
  ctx.lineTo(-54, -28)
  ctx.quadraticCurveTo(0, -50, 54, -28)
  ctx.lineTo(72, -12)
  ctx.quadraticCurveTo(108, -10, 118, 14)
  ctx.quadraticCurveTo(126, 54, 76, 60)
  ctx.lineTo(-76, 60)
  ctx.quadraticCurveTo(-126, 54, -118, 14)
  ctx.closePath()
  ctx.fillStyle = foil
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(0, -26, 58, 17, 0, 0, tau)
  ctx.fillStyle = '#FFE9A8'
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(0, -26, 38, 9, 0, 0, tau)
  ctx.fillStyle = '#C8922A'
  ctx.fill()
  line(ctx, -76, 46, 76, 46, 'rgba(255,250,220,.65)', 3)
  ctx.restore()
}

function background(ctx: Paint) {
  const wash = ctx.createLinearGradient(0, 0, posterWidth, posterHeight)
  wash.addColorStop(0, '#2A0B12')
  wash.addColorStop(0.42, deepRed)
  wash.addColorStop(0.68, '#5B1722')
  wash.addColorStop(1, '#210910')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, posterWidth, posterHeight)
  const halo = ctx.createRadialGradient(540, 760, 60, 540, 760, 860)
  halo.addColorStop(0, 'rgba(251,191,36,.22)')
  halo.addColorStop(1, 'rgba(251,191,36,0)')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, posterWidth, posterHeight)
  for (let i = 0; i < 96; i++) {
    const x = 34 + (((i * 977) % 1013) / 1013) * (posterWidth - 68)
    const y = 40 + (((i * 613) % 1867) / 1867) * (posterHeight - 80)
    star(ctx, x, y, 2 + (i % 4) * 1.4, i % 5 ? 'rgba(245,196,81,.42)' : bright)
  }
  for (const [inset, width, color] of [
    [28, 5, gold],
    [44, 1.6, 'rgba(245,196,81,.62)'],
    [62, 1, 'rgba(245,196,81,.3)'],
  ] as const) {
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.strokeRect(inset, inset, posterWidth - inset * 2, posterHeight - inset * 2)
  }
  for (const x of [62, posterWidth - 62])
    for (const y of [62, posterHeight - 62]) star(ctx, x, y, 17, gold)
  for (const y of [150, 1010, 1780]) {
    line(ctx, 92, y, 460, y, 'rgba(245,196,81,.45)', 1.4)
    line(ctx, 620, y, 988, y, 'rgba(245,196,81,.45)', 1.4)
    star(ctx, 540, y, 9, bright)
  }
}

/** Draw a 1080 × 1920 share poster using only local canvas primitives. */
export function drawPoster(
  canvas: HTMLCanvasElement,
  priority: Priority,
  locale: Locale = 'en',
  stats: MissionStats = getMissionStats(),
) {
  const copy = getMessages(locale).exportContent
  const words = copy.artwork
  const city = localizeCity(priority.city, locale)
  const display = locale === 'zh' ? '"Noto Sans SC", sans-serif' : '"Space Grotesk", sans-serif'
  const body = locale === 'zh' ? '"Noto Sans SC", sans-serif' : '"Inter", sans-serif'
  const mono = locale === 'zh' ? '"Noto Sans SC", sans-serif' : '"JetBrains Mono", monospace'
  canvas.width = posterWidth
  canvas.height = posterHeight
  const ctx = canvas.getContext('2d')!
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const label = (
    text: string,
    y: number,
    font: string,
    color: string,
    width = 880,
    spacing = 0,
    maxLines = 1,
  ) => {
    ctx.font = font
    ctx.fillStyle = color
    ctx.letterSpacing = spacing + 'px'
    const lines = wrapCertificateText(text, width, maxLines, (value) => ctx.measureText(value).width)
    lines.forEach((value, index) => {
      ctx.fillText(value, posterWidth / 2, y + (index - (lines.length - 1) / 2) * 46, width)
    })
    ctx.letterSpacing = '0px'
  }

  background(ctx)
  label(words.posterSubtitle, 218, '600 26px ' + mono, gold, 820, 9)
  label(words.posterTitle, 350, '700 104px ' + display, ivory, 920, -2)
  label(words.blessing, 446, '500 38px ' + body, muted, 860, 3)
  ingot(ctx, 540, 620, 1.35)
  star(ctx, 540, 620, 26, 'rgba(255,247,230,.85)')

  label(words.routeLabel + '  /  ' + city.code, 810, '600 24px ' + mono, gold, 820, 6)
  label(city.name, 880, '700 82px ' + display, ivory, 900)
  label(priority.recipient, 968, '600 46px ' + display, muted, 860, 2)

  label(words.statsLabel, 1082, '600 24px ' + mono, gold, 820, 7)
  line(ctx, 180, 1120, 900, 1120, 'rgba(245,196,81,.5)', 1.5)
  label(copy.statsGifts, 1190, '500 26px ' + mono, muted, 820, 3)
  label(stats.gifts.toLocaleString('en-US'), 1262, '700 68px ' + display, ivory, 920)
  label(copy.statsReserve + '  ' + stats.reserve + '%', 1340, '600 32px ' + mono, bright, 820, 2)

  label(copy.statsRecent, 1434, '600 24px ' + mono, gold, 820, 5)
  const records = recentDeliveries(stats)
  if (!records.length) {
    label('—', 1494, '500 30px ' + mono, muted, 820)
  } else {
    records.forEach((record, index) => {
      const name = localizeCity(record.city, locale).name
      label(
        name + '  ·  ' + record.amount.toLocaleString('en-US'),
        1494 + index * 62,
        '500 30px ' + body,
        ivory,
        840,
      )
    })
  }
  line(ctx, 180, 1730, 900, 1730, 'rgba(245,196,81,.5)', 1.5)
  label(words.issued, 1782, '500 25px ' + mono, muted, 860, 3)
  label(coordinates(city.lat, city.lng), 1834, '600 21px ' + mono, gold, 840, 3)
}
