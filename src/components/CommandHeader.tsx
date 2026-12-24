import {
  Crosshair,
  Download,
  Globe2,
  MapPinPlus,
  Snowflake,
  Telescope,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useEffect } from 'react'
import { useLocale } from '../i18n/LocaleContext'
import type { CameraMode } from '../globe/radarGlobeEngine'

const rigs = [Globe2, Telescope, Snowflake, Crosshair]
const speedTiers = [3, 6, 9]
type HeaderProps = {
  compact: boolean
  mode: CameraMode
  view: (n: CameraMode) => void
  speed: number
  setSpeed: (n: number) => void
  sound: boolean
  toggle: () => void
  schedule: () => void
  openExport: () => void
}
export function CameraRigs({ view, mode }: Pick<HeaderProps, 'view' | 'mode'>) {
  const c = useLocale().messages.content.command
  return (
    <nav className="camera-rigs" aria-label={c.camera}>
      {rigs.map((Icon, i) => (
        <button
          key={i}
          onClick={() => view(i as CameraMode)}
          title={c.cameraTitles[i]}
          aria-label={c.cameras[i]}
          aria-pressed={mode === i}
        >
          <Icon size={16} />
          <span>{c.cameras[i]}</span>
        </button>
      ))}
    </nav>
  )
}
export function CommandHeader({
  compact,
  mode,
  view,
  speed,
  setSpeed,
  sound,
  toggle,
  schedule,
  openExport,
}: HeaderProps) {
  const { locale, messages, setLocale } = useLocale()
  const c = messages.content.command

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
      const target = event.target
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable]')) {
        return
      }
      const key = event.key
      if (key >= '1' && key <= '4') {
        event.preventDefault()
        view((Number(key) - 1) as CameraMode)
        return
      }
      if (key === '+' || key === '=' || key === '-' || key === '_') {
        event.preventDefault()
        const index = speedTiers.indexOf(speed)
        const current = index < 0 ? 0 : index
        const delta = key === '+' || key === '=' ? 1 : -1
        const next = speedTiers[Math.min(speedTiers.length - 1, Math.max(0, current + delta))]
        if (next !== speed) setSpeed(next)
        return
      }
      const letter = key.toLowerCase()
      if (letter === 's') {
        event.preventDefault()
        toggle()
      } else if (letter === 'e') {
        event.preventDefault()
        openExport()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [view, setSpeed, toggle, openExport, speed])

  return (
    <header className="command-bar">
      <button
        className="wordmark flex items-center shrink-0"
        aria-label={c.title}
        onClick={() => view(0)}
      >
        <img src={c.brand} width="33" height="33" alt="" />
        <span>
          {c.short}
          <span>{c.title.slice(c.short.length)}</span>
        </span>
      </button>
      {!compact && <CameraRigs view={view} mode={mode} />}
      <div className="command-actions">
        <div role="group" aria-label={c.language} className="speeds languages">
          <button onClick={() => setLocale('zh')} aria-pressed={locale === 'zh'}>
            中文
          </button>
          <button onClick={() => setLocale('en')} aria-pressed={locale === 'en'}>
            EN
          </button>
        </div>
        <div role="group" aria-label={c.speed} className="speeds">
          {speedTiers.map((s, i) => (
            <button key={s} onClick={() => setSpeed(s)} aria-pressed={s === speed}>
              {i + 1}x
            </button>
          ))}
        </div>
        <button
          onClick={toggle}
          className="sound-btn"
          title={sound ? c.soundOff : c.soundOn}
          aria-label={sound ? c.soundOff : c.soundOn}
          aria-pressed={sound}
        >
          {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <button
          className="schedule-btn"
          onClick={schedule}
          title={c.scheduleLong}
          aria-label={c.schedule}
        >
          <MapPinPlus size={16} strokeWidth={2.2} />
          <span>{c.schedule}</span>
        </button>
        <button className="export-btn" onClick={openExport} title={c.exportLong} aria-label={c.export}>
          <Download size={16} />
          <span>{c.export}</span>
        </button>
      </div>
    </header>
  )
}
