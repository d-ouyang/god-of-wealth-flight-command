import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Award, Check, Circle, Copy, Download, Film, Image, RotateCcw, Square } from 'lucide-react'
import type { Priority } from '../store/flightStore'
import type { RadarAudio } from '../audio/radarAudio'
import { useLocale } from '../i18n/LocaleContext'
import {
  drawCertificate,
  filmSeconds,
  filmType,
  interceptFilm,
  previewFilm,
  saveCertificate,
  saveFile,
} from '../exporters/exportRadar'
import { drawPoster } from '../exporters/poster'
import { subscribeMissionStats } from '../store/missionStatsStore'
import { PlannerDialog } from './PlannerDialog'
import './export.css'

type ExportMode = 'certificate' | 'film' | 'poster'

interface ExportProps {
  priority: Priority
  onClose: () => void
  canvas: HTMLCanvasElement | null
  audio: RadarAudio
}

function canCopyImage() {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.clipboard?.write === 'function' &&
    typeof ClipboardItem !== 'undefined' &&
    typeof HTMLCanvasElement.prototype.toBlob === 'function'
  )
}

function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('empty canvas blob'))),
      'image/png',
    )
  })
}

export function ExportModal({ priority, onClose, canvas, audio }: ExportProps) {
  const { locale, messages } = useLocale()
  const copy = messages.exportContent
  const [mode, setMode] = useState<ExportMode>('certificate')
  const [recording, setRecording] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState('')
  const [copyState, setCopyState] = useState('')
  const [movie, setMovie] = useState<Blob | null>(null)
  const [filmURL, setFilmURL] = useState('')
  const art = useRef<HTMLCanvasElement>(null)
  const cancel = useRef<() => void>()
  const unavailable = !canvas ? copy.unavailable : !filmType() ? copy.unsupported : ''
  const film = mode === 'film'

  useEffect(() => () => cancel.current?.(), [])
  useEffect(() => {
    if (!movie) {
      setFilmURL('')
      return
    }
    const url = URL.createObjectURL(movie)
    setFilmURL(url)
    return () => URL.revokeObjectURL(url)
  }, [movie])

  useLayoutEffect(() => {
    const target = art.current
    if (!target) return
    if (mode === 'certificate') {
      drawCertificate(target, priority, locale)
      let disposed = false
      void document.fonts.ready.then(() => {
        if (!disposed) drawCertificate(target, priority, locale)
      })
      return () => {
        disposed = true
      }
    }
    if (mode === 'poster') {
      const paint = () => drawPoster(target, priority, locale)
      paint()
      let disposed = false
      void document.fonts.ready.then(() => {
        if (!disposed) paint()
      })
      const unsubscribe = subscribeMissionStats(() => {
        if (!disposed) paint()
      })
      return () => {
        disposed = true
        unsubscribe()
      }
    }
    if (canvas && !movie) return previewFilm(target, canvas, priority, locale)
  }, [mode, priority, canvas, movie, locale])

  function changeMode(next: ExportMode) {
    if (next === mode) return
    setMode(next)
    setSaved(false)
    setCopyState('')
    setError('')
    audio.chime()
  }

  async function downloadCertificate() {
    if (!art.current || saving) return
    setError('')
    setSaving(true)
    try {
      await saveCertificate(art.current, priority, locale)
      audio.chime()
      setSaved(true)
    } catch {
      setError(copy.imageError)
    } finally {
      setSaving(false)
    }
  }

  async function downloadPoster() {
    if (!art.current || saving) return
    setError('')
    setCopyState('')
    setSaving(true)
    try {
      const blob = await canvasBlob(art.current)
      saveFile(blob, copy.posterFile, priority.recipient, 'png')
      audio.chime()
      setSaved(true)
    } catch {
      setError(copy.imageError)
    } finally {
      setSaving(false)
    }
  }

  async function copyPoster() {
    if (!art.current || !canCopyImage()) return
    setError('')
    setCopyState('')
    try {
      const blob = await canvasBlob(art.current)
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      audio.chime()
      setCopyState(copy.imageCopied)
    } catch {
      setCopyState(copy.imageCopyFailed)
    }
  }

  function start() {
    if (!art.current || recording || unavailable) return
    setError('')
    setRecording(true)
    setElapsed(0)
    setSaved(false)
    const fail = () => {
      setRecording(false)
      cancel.current = undefined
      setError(copy.recordingError)
    }
    try {
      cancel.current = interceptFilm(art.current, audio.getStream(), {
        progress: setElapsed,
        finish: (file) => {
          cancel.current = undefined
          setRecording(false)
          setMovie(file)
          audio.chime()
          audio.fanfare()
        },
        fail,
      })
      audio.bells()
      audio.fanfare()
    } catch {
      fail()
    }
  }

  function abort() {
    cancel.current?.()
    cancel.current = undefined
    setRecording(false)
    setElapsed(0)
  }

  const info = film ? copy.videoInfo : mode === 'poster' ? copy.posterInfo : copy.pngInfo
  const message = error || (film && unavailable)
  return (
    <PlannerDialog
      id="rf-title"
      title={copy.heading}
      kicker={copy.kicker}
      icon={<Download size={21} />}
      closeLabel={copy.close}
      onClose={onClose}
    >
      <div className="rf-content">
        <div className="rf-choice">
          <button
            type="button"
            aria-pressed={mode === 'certificate'}
            onClick={() => changeMode('certificate')}
            disabled={recording || saving}
          >
            <Award size={16} />
            {copy.certificate}
          </button>
          <button
            type="button"
            aria-pressed={film}
            onClick={() => changeMode('film')}
            disabled={recording || saving}
          >
            <Film size={16} />
            {copy.film}
          </button>
          <button
            type="button"
            aria-pressed={mode === 'poster'}
            onClick={() => changeMode('poster')}
            disabled={recording || saving}
          >
            <Image size={16} />
            {copy.poster}
          </button>
        </div>
        <div className={'rf-art' + (film ? ' rf-video' : '') + (mode === 'poster' ? ' rf-poster' : '')}>
          {film && movie ? (
            <video aria-label={copy.filmPreview} controls playsInline src={filmURL || undefined} />
          ) : (
            <canvas
              ref={art}
              aria-label={film ? copy.filmPreview : mode === 'poster' ? copy.poster : copy.preview}
            />
          )}
        </div>
        {film && !message && (
          <div className="rf-film-info">
            {!recording && <p>{movie ? copy.ready : copy.recordHint}</p>}
            {recording && (
              <>
                <div className="rf-elapsed">
                  <span>{copy.recording}</span>
                  <span>
                    {Math.floor(elapsed).toString().padStart(2, '0')}s / {filmSeconds}s
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={copy.recording}
                  aria-valuenow={Math.floor(elapsed)}
                  aria-valuemin={0}
                  aria-valuemax={filmSeconds}
                  className="rf-progress"
                >
                  <div style={{ width: (elapsed / filmSeconds) * 100 + '%' }} />
                </div>
              </>
            )}
          </div>
        )}
        {message && (
          <div className="rf-error" role="alert">
            {message}
          </div>
        )}
        <div className="rf-footer">
          {film && movie ? (
            <button
              className="rf-repeat"
              onClick={() => {
                setMovie(null)
                setSaved(false)
              }}
            >
              <RotateCcw size={15} />
              {copy.again}
            </button>
          ) : (
            <div role="status" className={'rf-info' + (saved ? ' rf-success' : '')}>
              {saved ? (
                <>
                  <Check size={15} />
                  {copy.saved}
                </>
              ) : (
                copyState || info
              )}
            </div>
          )}
          {mode === 'certificate' ? (
            <button className="rf-action" onClick={downloadCertificate} disabled={saving}>
              <Download size={16} />
              {saving ? copy.saving : copy.download}
            </button>
          ) : mode === 'poster' ? (
            <div className="rf-poster-actions">
              {canCopyImage() && (
                <button className="rf-repeat" onClick={copyPoster}>
                  <Copy size={15} />
                  {copy.copyImage}
                </button>
              )}
              <button className="rf-action" onClick={downloadPoster} disabled={saving}>
                <Download size={16} />
                {saving ? copy.saving : copy.posterDownload}
              </button>
            </div>
          ) : recording ? (
            <button className="rf-action rf-stop" onClick={abort}>
              <Square size={13} fill="currentColor" />
              {copy.cancel}
            </button>
          ) : movie ? (
            <button
              className="rf-action"
              onClick={() => {
                saveFile(movie, copy.filmFile, priority.recipient, 'webm')
                setSaved(true)
              }}
            >
              {saved ? (
                <>
                  <Check size={16} />
                  {copy.downloaded}
                </>
              ) : (
                <>
                  <Download size={16} />
                  {copy.saveFilm}
                </>
              )}
            </button>
          ) : (
            <button className="rf-action" onClick={start} disabled={!!unavailable}>
              <Circle size={12} fill="currentColor" />
              {copy.record}
            </button>
          )}
        </div>
      </div>
    </PlannerDialog>
  )
}
