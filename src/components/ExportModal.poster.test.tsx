import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RadarAudio } from '../audio/radarAudio'
import { LocaleProvider } from '../i18n/LocaleContext'
import { getMessages } from '../i18n/messages'
import { defaultPriorityFor } from '../store/flightStore'
import { ExportModal } from './ExportModal'

function audioStub() {
  return {
    chime: vi.fn(),
    fanfare: vi.fn(),
    bells: vi.fn(),
    getStream: () => null,
  } as unknown as RadarAudio
}

function openModal(locale: 'zh' | 'en' = 'zh', feed: HTMLCanvasElement | null = document.createElement('canvas')) {
  const audio = audioStub()
  render(
    <LocaleProvider locale={locale} setLocale={() => undefined}>
      <ExportModal
        priority={defaultPriorityFor(locale)}
        onClose={() => undefined}
        canvas={feed}
        audio={audio}
      />
    </LocaleProvider>,
  )
  return audio
}

function canvasLabel() {
  return document.querySelector('.rf-art canvas')?.getAttribute('aria-label')
}

function probeCanvasContext() {
  const gradient = { addColorStop() {} }
  return new Proxy({} as Record<string, unknown>, {
    get(_target, key) {
      if (key === 'measureText') return (value: string) => ({ width: String(value).length * 12 })
      if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => gradient
      return () => undefined
    },
    set: () => true,
  })
}

describe('export modal with poster tab', () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      probeCanvasContext() as unknown as CanvasRenderingContext2D,
    )
    vi.stubGlobal('requestAnimationFrame', () => 1)
    vi.stubGlobal('cancelAnimationFrame', () => undefined)
    Object.defineProperty(HTMLCanvasElement.prototype, 'toBlob', {
      configurable: true,
      value: (callback: (blob: Blob | null) => void) => callback(new Blob(['png'], { type: 'image/png' })),
    })
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: () => 'blob:test' })
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: () => undefined })
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    delete (HTMLCanvasElement.prototype as unknown as Record<string, unknown>).captureStream
    delete (navigator as unknown as Record<string, unknown>).clipboard
  })

  it('switches between certificate, film and poster without regressing the first two tabs', () => {
    openModal()
    const copy = getMessages('zh').exportContent
    const certificate = screen.getByRole('button', { name: copy.certificate })
    const film = screen.getByRole('button', { name: copy.film })
    const poster = screen.getByRole('button', { name: copy.poster })
    expect(certificate.getAttribute('aria-pressed')).toBe('true')
    expect(canvasLabel()).toBe(copy.preview)
    expect(screen.getByRole('button', { name: copy.download })).toBeInTheDocument()

    fireEvent.click(film)
    expect(film.getAttribute('aria-pressed')).toBe('true')
    expect(canvasLabel()).toBe(copy.filmPreview)
    expect(screen.getByRole('button', { name: copy.record })).toBeInTheDocument()

    fireEvent.click(poster)
    expect(poster.getAttribute('aria-pressed')).toBe('true')
    expect(canvasLabel()).toBe(copy.poster)
    expect(screen.getByRole('button', { name: copy.posterDownload })).toBeInTheDocument()
    expect(screen.getByRole('status').textContent).toBe(copy.posterInfo)

    fireEvent.click(certificate)
    expect(canvasLabel()).toBe(copy.preview)
    expect(screen.getByRole('button', { name: copy.download })).toBeInTheDocument()
  })

  it('downloads the poster with the existing saveFile naming', async () => {
    const downloads: string[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      downloads.push(this.download)
    })
    openModal()
    const copy = getMessages('zh').exportContent
    fireEvent.click(screen.getByRole('button', { name: copy.poster }))
    fireEvent.click(screen.getByRole('button', { name: copy.posterDownload }))
    await waitFor(() => expect(downloads).toEqual(['财神海报-欧阳.png']))
  })

  it('hides the copy button when the clipboard image API is unavailable', () => {
    openModal()
    const copy = getMessages('zh').exportContent
    fireEvent.click(screen.getByRole('button', { name: copy.poster }))
    expect(screen.queryByRole('button', { name: copy.copyImage })).not.toBeInTheDocument()
  })

  it('reports success after copying the poster image', async () => {
    const write = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { write } })
    vi.stubGlobal('ClipboardItem', class { constructor(public parts: unknown) {} })
    const audio = openModal()
    const copy = getMessages('zh').exportContent
    fireEvent.click(screen.getByRole('button', { name: copy.poster }))
    fireEvent.click(screen.getByRole('button', { name: copy.copyImage }))
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain(copy.imageCopied))
    expect(write).toHaveBeenCalledTimes(1)
    expect((audio.chime as ReturnType<typeof vi.fn>)).toHaveBeenCalled()
  })

  it('reports failure without throwing when clipboard writing is rejected', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { write: vi.fn().mockRejectedValue(new Error('denied')) },
    })
    vi.stubGlobal('ClipboardItem', class { constructor(public parts: unknown) {} })
    openModal()
    const copy = getMessages('zh').exportContent
    fireEvent.click(screen.getByRole('button', { name: copy.poster }))
    fireEvent.click(screen.getByRole('button', { name: copy.copyImage }))
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain(copy.imageCopyFailed))
  })

  it('plays fanfare when recording starts, keeping the existing recording controls', () => {
    class Recorder {
      static isTypeSupported() { return true }
      state = 'inactive'
      ondataavailable: unknown = null
      onerror: unknown = null
      onstop: unknown = null
      start() { this.state = 'recording' }
      stop() { this.state = 'inactive' }
    }
    vi.stubGlobal('MediaRecorder', Recorder)
    Object.defineProperty(HTMLCanvasElement.prototype, 'captureStream', {
      configurable: true,
      value: () => ({ getTracks: () => [], addTrack: () => undefined }),
    })
    const audio = openModal()
    const copy = getMessages('zh').exportContent
    fireEvent.click(screen.getByRole('button', { name: copy.film }))
    fireEvent.click(screen.getByRole('button', { name: copy.record }))
    expect((audio.fanfare as ReturnType<typeof vi.fn>)).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: copy.cancel })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: copy.cancel }))
  })

  it('uses the English poster tab labels', () => {
    openModal('en')
    const copy = getMessages('en').exportContent
    fireEvent.click(screen.getByRole('button', { name: copy.poster }))
    expect(screen.getByRole('button', { name: copy.posterDownload })).toBeInTheDocument()
    expect(screen.getByRole('status').textContent).toBe(copy.posterInfo)
  })
})
