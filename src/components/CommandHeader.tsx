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
import { useLocale } from '../i18n/LocaleContext'
import type { CameraMode } from '../globe/radarGlobeEngine'

const rigs = [Globe2, Telescope, Snowflake, Crosshair]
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
          {[1, 3, 6].map((s) => (
            <button key={s} onClick={() => setSpeed(s)} aria-pressed={s === speed}>
              {s}x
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
