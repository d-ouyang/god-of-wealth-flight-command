import type { Priority } from '../store/flightStore'
import type { Locale } from '../i18n/locale'
import { getMessages } from '../i18n/messages'
import { localizeCity } from '../data/worldCities'
import { wrapCertificateText } from '../globe/canvasTextFit'
import { recentDeliveries, type MissionStats } from '../store/missionStats'
import { getMissionStats } from '../store/missionStatsStore'
const ink = '#122e46'
const gold = '#ab792e'
const red = '#a2313d'
const ivory = '#fffaf0'
const display = '"Space Grotesk", sans-serif'
const mono = '"JetBrains Mono", monospace'
const body = '"Inter", sans-serif'
const tau = Math.PI * 2

type Paint = CanvasRenderingContext2D

function line(ctx: Paint, x: number, y: number, x2: number, y2: number, color: string, width = 1) {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x2, y2)
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke()
}

function star(ctx: Paint, x: number, y: number, radius: number, color: string, points = 4) {
  ctx.beginPath()
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI / 2
    const r = i % 2 ? radius * 0.27 : radius
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}

function arcLabel(ctx: Paint, value: string, center: number, radius: number, step: number) {
  const chars = Array.from(value)
  chars.forEach((char, index) => {
    ctx.save()
    ctx.rotate(center + step * (index - (chars.length - 1) / 2))
    ctx.translate(0, -radius)
    if (step < 0) ctx.rotate(Math.PI)
    ctx.fillText(char, 0, 0)
    ctx.restore()
  })
}

function seal(ctx: Paint, x: number, y: number, sealText: string, stampText: string) {
  ctx.save()
  ctx.translate(x, y)
  const foil = ctx.createLinearGradient(-51, -61, 60, 56)
  foil.addColorStop(0, '#916021')
  foil.addColorStop(0.31, '#f2d184')
  foil.addColorStop(0.54, '#c5984a')
  foil.addColorStop(0.77, '#f7d487')
  foil.addColorStop(1, '#885817')
  ctx.beginPath()
  for (let i = 0; i < 88; i++) {
    const a = (i * tau) / 88
    const r = i % 2 ? 71 : 77
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  ctx.closePath()
  ctx.fillStyle = foil
  ctx.fill()
  for (const [radius, color] of [
    [66, ink],
    [63.5, foil],
    [62, ink],
    [42, foil],
    [40, ink],
  ] as const) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, tau)
    ctx.fill()
  }
  ctx.font = '600 12px ' + mono
  ctx.textBaseline = 'middle'
  ctx.fillStyle = ivory
  arcLabel(ctx, sealText, 0, 52, 0.224)
  arcLabel(ctx, stampText, Math.PI, 52, -0.232)
  for (const dx of [-52, 52]) star(ctx, dx, 0, 5, '#e9bf70')
  ctx.rotate(Math.PI / 4)
  star(ctx, 0, 0, 24, '#c5984a')
  ctx.rotate(-Math.PI / 4)
  star(ctx, 0, 0, 35, '#f8db92')
  star(ctx, 0, 0, 13, ivory)
  ctx.restore()
}

function frame(ctx: Paint) {
  const paper = ctx.createRadialGradient(600, 370, 180, 600, 390, 790)
  paper.addColorStop(0, '#fffdf7')
  paper.addColorStop(1, '#f2e8d5')
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 1200, 800)
  ctx.save()
  ctx.translate(600, 388)
  ctx.strokeStyle = 'rgba(153,117,49,.13)'
  ctx.lineWidth = 0.9
  for (let i = 0; i < 26; i++) {
    ctx.beginPath()
    for (let j = 0; j <= 540; j++) {
      const a = (tau * j) / 540
      const r = 245 + 36 * Math.sin(12 * a + i * 0.16) + i * 0.85
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    ctx.stroke()
  }
  ctx.restore()
  for (const [inset, width, color] of [
    [16, 3, ink],
    [23, 1, gold],
    [37, 1.5, gold],
    [41, 0.6, gold],
  ] as const) {
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.strokeRect(inset, inset, 1200 - inset * 2, 800 - inset * 2)
  }
  for (const x of [0, 1200])
    for (const y of [0, 800]) {
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(x ? -1 : 1, y ? -1 : 1)
      ctx.fillStyle = '#f6efdf'
      ctx.fillRect(26, 26, 52, 52)
      line(ctx, 37, 78, 78, 37, gold, 1.5)
      line(ctx, 41, 82, 82, 41, gold, 0.8)
      for (let j = 0; j < 2; j++) {
        ctx.save()
        if (j) ctx.transform(0, 1, 1, 0, 0, 0)
        line(ctx, 55, 32, 146, 32, gold)
        star(ctx, 146, 32, 4, gold)
        ctx.restore()
      }
      star(ctx, 42, 42, 14, ink)
      star(ctx, 64, 64, 11, gold)
      ctx.restore()
    }
}

function rows(ctx: Paint, input: string, maxWidth: number, maxLines: number) {
  return wrapCertificateText(input, maxWidth, maxLines, (text) => ctx.measureText(text).width)
}

export function coordinates(lat: number, lng: number) {
  return (
    Math.abs(lat).toFixed(2) +
    '°' +
    (lat < 0 ? 'S' : 'N') +
    '  ' +
    Math.abs(lng).toFixed(2) +
    '°' +
    (lng < 0 ? 'W' : 'E')
  )
}

/** The preview uses the same full resolution artwork as the saved file. */
export function drawCertificate(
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
  canvas.width = 2400
  canvas.height = 1600
  const ctx = canvas.getContext('2d')!
  ctx.scale(2, 2)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const label = (
    text: string,
    x: number,
    y: number,
    font: string,
    color: string,
    width: number,
    spacing = 0,
  ) => {
    ctx.font = font
    ctx.fillStyle = color
    ctx.letterSpacing = spacing + 'px'
    const fitted = wrapCertificateText(text, width, 1, (value) => ctx.measureText(value).width)[0]
    ctx.fillText(fitted, x, y, width)
    ctx.letterSpacing = '0px'
  }
  frame(ctx)
  for (const dir of [-1, 1]) {
    line(ctx, 600 + dir * 44, 98, 600 + dir * 190, 98, gold, 1.6)
    line(ctx, 600 + dir * 53, 106, 600 + dir * 150, 106, gold)
    star(ctx, 600 + dir * 209, 98, 8, gold)
  }
  ctx.save()
  ctx.translate(600, 98)
  ctx.rotate(Math.PI / 4)
  star(ctx, 0, 0, 23, gold)
  ctx.rotate(-Math.PI / 4)
  star(ctx, 0, 0, 36, ink)
  star(ctx, 0, 0, 12, '#e8b352')
  ctx.restore()
  label(words.command, 600, 157, '600 21px ' + mono, ink, 920, 5)
  label(words.title, 600, 227, '700 80px ' + display, ink, 986, -2)
  label(words.subheading, 600, 291, '600 17px ' + mono, '#896026', 960, 4)
  label(words.intro, 600, 350, '400 24px ' + body, ink, 975)
  label(priority.recipient, 600, 411, '700 66px ' + display, red, 952)
  for (const dir of [-1, 1]) {
    line(ctx, 600 + dir * 19, 465, 600 + dir * 428, 465, gold, 1.4)
    star(ctx, 600 + dir * 428, 465, 5, gold)
  }
  star(ctx, 600, 465, 11, gold)
  line(ctx, 482, 492, 482, 575, '#bc9d67', 1)
  label(words.destination, 285, 507, '600 17px ' + mono, '#896026', 350, 3)
  label(city.name, 285, 551, '700 31px ' + display, ink, 352)
  label(words.gift, 790, 507, '600 17px ' + mono, '#896026', 490, 3)
  const giftFont = priority.gift.length > 66 ? '600 21px ' + display : '600 25px ' + display
  ctx.font = giftFont
  const gift = rows(ctx, priority.gift, 524, 2)
  gift.forEach((str, i) => label(str, 790, 551 + (i - (gift.length - 1) / 2) * 29, giftFont, ink, 537))
  seal(ctx, 600, 663, words.seal, words.stamp)
  label(coordinates(priority.city.lat, priority.city.lng), 285, 660, '600 21px ' + mono, ink, 355)
  label(words.signature, 912, 652, locale === 'zh' ? '700 36px ' + display : 'italic 40px Georgia, serif', red, 344)
  for (const x of [285, 912]) line(ctx, x - 147, 683, x + 147, 683, gold, 1.2)
  label(words.id + '  /  ' + priority.city.code, 285, 706, '600 15px ' + mono, ink, 320, 3)
  label(words.signed, 912, 706, '600 15px ' + mono, ink, 320, 3)
  const telemetry = recentDeliveries(stats)
  const summary = [
    copy.statsGifts + ' ' + stats.gifts.toLocaleString('en-US'),
    copy.statsReserve + ' ' + stats.reserve + '%',
    copy.statsRecent + ' ' + telemetry.length,
  ]
  summary.forEach((text, index) =>
    label(text, 230 + index * 370, 742, '600 14px ' + (locale === 'zh' ? body : mono), '#896026', 370, 1),
  )
}
