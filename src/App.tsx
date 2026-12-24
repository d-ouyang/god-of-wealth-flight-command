import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'
import { CameraRigs, CommandHeader } from './components/CommandHeader'
import { GlobeCanvas } from './components/GlobeCanvas'
import { TelemetrySidebar } from './components/TelemetrySidebar'
import { PriorityStopModal } from './components/PriorityStopModal'
import { ExportModal } from './components/ExportModal'
import { FlightManifest } from './components/FlightManifest'
import { CityInfo } from './components/CityInfo'
import { RadarAudio } from './audio/radarAudio'
import { arrivalSound } from './audio/arrivalSound'
import { LocaleProvider } from './i18n/LocaleContext'
import { applyDocumentLocale, readLocale, writeLocale, type Locale } from './i18n/locale'
import { getMessages } from './i18n/messages'
import {
  defaultPriorityFor,
  isUnlockedDefault,
  readPriority,
  savePriority,
  copyLink,
  shareURL,
  type Priority,
} from './store/flightStore'
import { instruments } from './store/telemetry'
import { noteArrival } from './store/missionStatsStore'
import { Flight, flightRoute } from './globe/flightArcs'
import { type CameraMode, type RadarGlobeEngine } from './globe/radarGlobeEngine'
import type { City } from './data/worldCities'

type Modal = 'export' | 'manifest' | 'planner' | null

function hasGiftHash() {
  return window.location.hash.startsWith('#gift=')
}

export function App() {
  const [locale, setLocaleState] = useState<Locale>(readLocale)
  const [locked, setLocked] = useState(hasGiftHash)
  const [priority, setPriority] = useState(() => (hasGiftHash() ? readPriority() : defaultPriorityFor(readLocale())))
  const [frame, setFrame] = useState(() => new Flight(priority).frame())
  const [speed, setSpeed] = useState(3)
  const [mode, setMode] = useState<CameraMode>(0)
  const [audio] = useState(() => new RadarAudio())
  const [sound, setSound] = useState(false)
  const [modal, setModal] = useState<Modal>(null)
  const [feed, setFeed] = useState<HTMLCanvasElement | null>(null)
  const [city, setCity] = useState<City | null>(null)
  const [toast, setToast] = useState<{ label: string; link?: string } | null>(null)
  const [compact, setCompact] = useState(() => matchMedia('(max-width: 800px)').matches)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const engine = useRef<RadarGlobeEngine | null>(null)
  const telemetry = instruments(frame)
  const messages = getMessages(locale)
  const c = messages.content.stage

  function setLocale(next: Locale) {
    writeLocale(next)
    setLocaleState(next)
    applyDocumentLocale(next, getMessages(next).content.command.title)
    if (!locked) {
      const nextPriority = defaultPriorityFor(next)
      setPriority(nextPriority)
      engine.current?.setPriority(nextPriority, false)
    }
    engine.current?.setLocale(next)
  }

  useEffect(() => {
    applyDocumentLocale(locale, messages.content.command.title)
  }, [locale, messages.content.command.title])

  useEffect(() => {
    const viewport = matchMedia('(max-width: 800px)')
    const resized = () => setCompact(viewport.matches)
    viewport.addEventListener('change', resized)
    const query = matchMedia('(prefers-reduced-motion: reduce)')
    const motion = () => {
      setReduced(query.matches)
      if (engine.current) engine.current.reduced = query.matches
    }
    const load = () => {
      const p = readPriority()
      setLocked(hasGiftHash())
      setPriority(p)
      setCity(null)
      setMode(3)
      engine.current?.setPriority(p, false)
    }
    const ping = window.setInterval(() => audio.ping(), 4700)
    query.addEventListener('change', motion)
    window.addEventListener('hashchange', load)
    return () => {
      window.clearInterval(ping)
      window.removeEventListener('hashchange', load)
      viewport.removeEventListener('change', resized)
      query.removeEventListener('change', motion)
      audio.dispose()
    }
  }, [audio])
  useEffect(() => {
    if (!toast || toast.link) return
    const timer = window.setTimeout(() => setToast(null), 3700)
    return () => window.clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !modal) {
        setToast(null)
        setCity(null)
      }
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [modal])
  function view(n: CameraMode) {
    setMode(n)
    setCity(null)
    engine.current?.setView(n)
    if (n === 1) audio.bells()
    else audio.chime()
  }
  function select(next: City | null) {
    setCity(next)
    if (!next) return
    const n = next.code === priority.city.code ? 3 : 0
    setMode(n)
    engine.current?.setView(n, next)
    audio.ping()
  }
  function open(next: Modal) {
    setCity(null)
    if (next === 'export') setFeed(engine.current?.getFeed(true) ?? null)
    if (modal === 'export' && next !== 'export') engine.current?.getFeed(false)
    setModal(next)
    if (next) audio.chime()
  }
  async function share(link: string, lockedShare: boolean) {
    const done = await copyLink(link)
    if (done) setToast({ label: lockedShare ? c.routed : c.copied })
    else setToast({ label: c.copyFailed, link })
  }
  function lock(p: Priority) {
    const link = savePriority(p)
    setLocked(true)
    setPriority(p)
    setCity(null)
    setModal(null)
    setMode(3)
    engine.current?.setPriority(p)
    audio.fanfare()
    void share(link, true)
  }
  return (
    <LocaleProvider locale={locale} setLocale={setLocale}>
      <div className="console-shell">
        <CommandHeader
          compact={compact}
          mode={mode}
          view={view}
          speed={speed}
          setSpeed={(s) => {
            setSpeed(s)
            if (engine.current) engine.current.speed = s
            audio.chime()
          }}
          sound={sound}
          toggle={() => {
            audio.setEnabled(!sound)
            setSound(!sound)
          }}
          schedule={() => open('planner')}
          openExport={() => open('export')}
        />
        <main className="mission">
          <section className="stage">
            <GlobeCanvas
              engine={engine}
              priority={priority}
              reduced={reduced}
              telemetry={telemetry}
              reset={() => view(0)}
              events={{
                telemetry: setFrame,
                mode: setMode,
                select,
                arrived: (event) => {
                  noteArrival(event.city, event.seq, priority.city)
                  if (arrivalSound(event.kind) === 'collect') audio.collect()
                  else audio.bells()
                },
              }}
            />
            {compact && <CameraRigs view={view} mode={mode} />}
          </section>
          {city && (
            <CityInfo
              city={city}
              priority={priority}
              close={() => setCity(null)}
              edit={() => open('planner')}
            />
          )}
          <TelemetrySidebar
            priority={priority}
            reduced={reduced}
            telemetry={telemetry}
            frame={frame}
            onNext={() => select(frame.next)}
            onPriority={() => select(priority.city)}
            onManifest={() => open('manifest')}
            share={() => {
              audio.chime()
              void share(shareURL(priority), false)
            }}
          />
        </main>
        {modal === 'manifest' && (
          <FlightManifest
            priority={priority}
            route={flightRoute(priority)}
            nextIndex={frame.nextIndex}
            onSelect={select}
            onClose={() => open(null)}
          />
        )}
        {modal === 'planner' && (
          <PriorityStopModal priority={priority} onLock={lock} onClose={() => open(null)} />
        )}
        {modal === 'export' && (
          <ExportModal priority={priority} audio={audio} canvas={feed} onClose={() => open(null)} />
        )}
        {toast && (
          <div role="status" className="toast panel">
            <CheckCircle2 size={17} />
            <div>
              {toast.label}
              {toast.link && (
                <input
                  readOnly
                  onFocus={(e) => e.target.select()}
                  value={toast.link}
                  aria-label={c.copyFailed}
                />
              )}
            </div>
            <button aria-label={c.dismiss} onClick={() => setToast(null)}>
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    </LocaleProvider>
  )
}

export { isUnlockedDefault }
