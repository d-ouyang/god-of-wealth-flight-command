import type { Priority } from '../store/flightStore'
import type { Locale } from '../i18n/locale'
import { getMessages } from '../i18n/messages'
import { exportContent } from '../content'
import { localizeCity } from '../data/worldCities'
import type { FlightFrame } from '../globe/flightArcs'
import type { MissionStats } from '../store/missionStats'
import { getMissionStats } from '../store/missionStatsStore'
import { timer } from '../store/telemetry'
import { coordinates } from './certificate'

export { drawCertificate } from './certificate'
export const filmSeconds = 20
const frameRate = 60

export function downloadName(title: string, recipient: string, extension: 'webm' | 'png') {
  const suffix = recipient.replace(/[^\p{L}\p{N}-]+/gu, '-').replace(/^-|-$/g, '')
  return title + (suffix && '-' + suffix) + '.' + extension
}

export function saveFile(blob: Blob, title: string, recipient: string, extension: 'webm' | 'png') {
  const a = document.createElement('a')
  a.download = downloadName(title, recipient, extension)
  const objectURL = URL.createObjectURL(blob)
  a.href = objectURL
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(objectURL), 30000)
}

export function saveCertificate(canvas: HTMLCanvasElement, priority: Priority, locale: Locale = 'en') {
  const copy = getMessages(locale).exportContent
  return new Promise<void>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error(copy.imageError))
      saveFile(blob, copy.certificateFile, priority.recipient, 'png')
      resolve()
    }, 'image/png')
  })
}

export type FilmOverlay = { frame?: FlightFrame | null; stats?: MissionStats }

/** Composite the live flight feed and a small set of film-only instrument markings. */
export function previewFilm(
  canvas: HTMLCanvasElement,
  feed: HTMLCanvasElement,
  priority: Priority,
  locale: Locale = 'en',
  overlay: FilmOverlay = {},
) {
  const copy = getMessages(locale).exportContent
  const city = localizeCity(priority.city, locale)
  const display = locale === 'zh' ? '"Noto Sans SC", sans-serif' : '"Space Grotesk", sans-serif'
  const mono = locale === 'zh' ? '"Noto Sans SC", sans-serif' : '"JetBrains Mono", monospace'
  const scale = Math.min(1920 / feed.width, 1080 / feed.height, 1.5)
  const w = (canvas.width = Math.max(2, Math.round((feed.width * scale) / 2) * 2))
  const h = (canvas.height = Math.max(2, Math.round((feed.height * scale) / 2) * 2))
  const ctx = canvas.getContext('2d', { alpha: false })!
  const sz = Math.max(0.4, Math.min(w, h) / 840)
  const gradient = ctx.createLinearGradient(0, 0, 0, h)
  gradient.addColorStop(0, 'rgba(4,10,18,.91)')
  gradient.addColorStop(0.15, 'rgba(4,10,18,0)')
  gradient.addColorStop(0.83, 'rgba(4,10,18,0)')
  gradient.addColorStop(1, 'rgba(4,10,18,.94)')
  let frame = 0
  function draw() {
    ctx.fillStyle = '#040A12'
    ctx.fillRect(0, 0, w, h)
    const ratio = Math.min(w / feed.width, h / feed.height)
    const fw = feed.width * ratio,
      fh = feed.height * ratio
    ctx.drawImage(feed, (w - fw) / 2, (h - fh) / 2, fw, fh)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, w, h)
    const inset = 36 * sz
    ctx.font = '600 ' + 20 * sz + 'px ' + mono
    ctx.letterSpacing = 2 * sz + 'px'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#edf6ff'
    ctx.fillText(copy.artwork.command, inset, inset * 1.22, w * 0.64)
    ctx.textAlign = 'right'
    ctx.fillStyle = '#f43f5e'
    ctx.beginPath()
    ctx.arc(w - inset - 76 * sz, inset * 1.22, 6 * sz, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#edf6ff'
    ctx.fillText(copy.artwork.online, w - inset, inset * 1.22)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#fbbf24'
    ctx.font = '600 ' + 16 * sz + 'px ' + mono
    ctx.fillText(
      copy.artwork.priority + '  /  ' + coordinates(priority.city.lat, priority.city.lng),
      inset,
      h - inset * 2.16,
      w - 2 * inset,
    )
    const stats = overlay.stats ?? getMissionStats()
    const next = localizeCity(overlay.frame?.next ?? priority.city, locale)
    const eta = overlay.frame ? timer(Math.ceil(overlay.frame.eta)) : '00:00'
    ctx.font = '600 ' + 14 * sz + 'px ' + mono
    ctx.letterSpacing = 1 * sz + 'px'
    ctx.fillStyle = '#fbbf24'
    ctx.fillText('NEXT  ' + next.name + '   ·   ETA ' + eta, inset, h - inset * 3.3, w - 2 * inset)
    ctx.fillStyle = '#edf6ff'
    ctx.fillText(
      copy.statsGifts + '  ' + stats.gifts.toLocaleString('en-US'),
      inset,
      h - inset * 2.8,
      w - 2 * inset,
    )
    ctx.fillStyle = '#edf6ff'
    ctx.font = '600 ' + 31 * sz + 'px ' + display
    ctx.letterSpacing = '0px'
    ctx.fillText(
      city.name + '  ·  ' + priority.recipient,
      inset,
      h - inset * 1.1,
      w - 2 * inset,
    )
    frame = requestAnimationFrame(draw)
  }
  draw()
  return () => cancelAnimationFrame(frame)
}

export function filmType(): string | undefined {
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return
  return [
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp8',
    'video/webm;codecs=vp9',
    'video/webm',
  ].find((type) => MediaRecorder.isTypeSupported(type))
}

type RecorderEvents = {
  progress: (elapsed: number) => void
  finish: (movie: Blob) => void
  fail: () => void
}

// Chromium records a live WebM segment with no duration, so some players show
// an infinite timeline until playback ends. Add a duration only to that exact
// streaming layout. Other encoders' containers are passed through untouched.
async function finaliseTimeline(file: Blob): Promise<Blob> {
  const header = new Uint8Array(await file.slice(0, 256).arrayBuffer())
  const matches = (at: number, pattern: number[]) =>
    pattern.every((value, i) => header[at + i] === value)
  const info = header.findIndex((byte, i) => byte === 0x15 && matches(i, [0x15, 0x49, 0xa9, 0x66]))
  if (info < 12 || !matches(info - 12, [0x18, 0x53, 0x80, 0x67, 1, 255, 255, 255, 255, 255, 255, 255]))
    return file
  const size = info + 4
  // The Info element must use a 1-byte length and millisecond timecode scale.
  if (
    header[size] < 0x80 ||
    header[size] > 0xf3 ||
    !matches(size + 1, [0x2a, 0xd7, 0xb1, 0x83, 0x0f, 0x42, 0x40])
  )
    return file
  const end = size + 1 + (header[size] & 0x7f)
  if (!matches(end, [0x16, 0x54, 0xae, 0x6b])) return file
  for (let i = size + 1; i < end; i++) if (matches(i, [0x44, 0x89])) return file
  const duration = new Uint8Array(11)
  duration.set([0x44, 0x89, 0x88])
  new DataView(duration.buffer).setFloat64(3, filmSeconds * 1000)
  header[size] += duration.length
  return new Blob([header.slice(0, end), duration, file.slice(end)], { type: file.type })
}

export function interceptFilm(
  canvas: HTMLCanvasElement,
  audio: MediaStream | null,
  events: RecorderEvents,
) {
  const mimeType = filmType()
  if (!mimeType) throw new Error(exportContent.unsupported)
  const stream = canvas.captureStream(frameRate)
  audio?.getAudioTracks().forEach((track) => stream.addTrack(track.clone()))
  let timer = 0,
    ticker = 0
  let cancelled = false
  const chunks: BlobPart[] = []
  const clean = () => {
    clearTimeout(timer)
    clearInterval(ticker)
    stream.getTracks().forEach((track) => track.stop())
  }

  try {
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_000_000 })
    recorder.ondataavailable = (event) => {
      if (!cancelled && event.data.size) chunks.push(event.data)
    }
    recorder.onerror = () => {
      clean()
      if (!cancelled) events.fail()
      cancelled = true
    }
    recorder.onstop = async () => {
      clean()
      if (cancelled) return
      if (!chunks.length) return events.fail()
      const raw = new Blob(chunks, { type: 'video/webm' })
      const movie = await finaliseTimeline(raw).catch(() => raw)
      if (!cancelled) events.finish(movie)
    }
    recorder.start(1000)
    const start = performance.now()
    ticker = window.setInterval(() => {
      events.progress(Math.min(filmSeconds, (performance.now() - start) / 1000))
    }, 100)
    timer = window.setTimeout(() => {
      if (recorder.state !== 'inactive') recorder.stop()
    }, filmSeconds * 1000)
    return () => {
      cancelled = true
      if (recorder.state !== 'inactive') recorder.stop()
      clean()
    }
  } catch (error) {
    clean()
    throw error
  }
}
