import {
  Activity,
  ArrowUpFromLine,
  Coins,
  ChevronDown,
  ChevronRight,
  Clock3,
  Gift,
  Gauge,
  List,
  Navigation,
  Star,
  Link2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/LocaleContext'
import { localizeCity } from '../data/worldCities'
import type { Priority } from '../store/flightStore'
import {
  recentDeliveries,
  reserveLowThreshold,
  type DeliveryKind,
  type DeliveryRecord,
  type MissionStats,
} from '../store/missionStats'
import {
  getMissionStats,
  manualDeliver,
  noteArrival,
  resupply,
  subscribeMissionStats,
} from '../store/missionStatsStore'
import { instruments, type Readout } from '../store/telemetry'
import type { FlightFrame } from '../globe/flightArcs'
import { CrtRadarScope } from './CrtRadarScope'
type HUDProps = {
  priority: Priority
  telemetry: Readout
  frame: FlightFrame
  reduced: boolean
  onPriority: () => void
  onNext: () => void
  onManifest: () => void
  share: () => void
}

type Pulse = { amount: number; kind: DeliveryKind; id: number }

const resupplyCooldownMs = 2000
const giftsTweenMs = 600

const commandStyle: React.CSSProperties = {
  flex: '1 1 auto',
  minWidth: 96,
  padding: '7px 10px',
  border: '1px solid #34506a',
  borderRadius: 5,
  background: '#12283c',
  color: '#deecfc',
  font: '600 11px/1.3 var(--mono)',
  letterSpacing: '0.02em',
  textAlign: 'center',
  transition: 'none',
}

const statusStyle: React.CSSProperties = {
  font: '500 11px/1.4 var(--mono)',
  letterSpacing: '0.02em',
}

/** Reveals small increments on top of the multi-billion gift counter. */
function useTweenedGifts(target: number, reduced: boolean) {
  const [display, setDisplay] = useState(target)
  const current = useRef(target)
  const frame = useRef(0)

  useEffect(() => {
    cancelAnimationFrame(frame.current)
    if (reduced || current.current === target) {
      current.current = target
      setDisplay(target)
      return
    }
    const from = current.current
    const start = performance.now()
    const tweenStep = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / giftsTweenMs))
      const value = Math.round(from + (target - from) * progress)
      current.current = value
      setDisplay(value)
      if (progress < 1) frame.current = requestAnimationFrame(tweenStep)
    }
    frame.current = requestAnimationFrame(tweenStep)
    return () => cancelAnimationFrame(frame.current)
  }, [target, reduced])

  return display
}

export function TelemetrySidebar({
  priority,
  frame,
  reduced,
  onPriority,
  onNext,
  onManifest,
  share,
}: HUDProps) {
  const [collapsed, collapse] = useState(false)
  const [stats, setStats] = useState<MissionStats>(getMissionStats)
  const [pulse, setPulse] = useState<Pulse | null>(null)
  const [cooling, setCooling] = useState(false)
  const [resupplied, setResupplied] = useState(false)
  const lastDelivery = useRef<DeliveryRecord | null>(null)
  const pulseId = useRef(0)
  const { locale, messages } = useLocale()
  const h = messages.content.hud
  const stage = messages.content.stage

  useEffect(() => subscribeMissionStats(() => setStats(getMissionStats())), [])

  // Engine arrivals are the primary driver; this keeps standalone frames in sync
  // and is deduplicated inside the shared store by the explicit arrival sequence.
  useEffect(() => {
    if (frame.arrivalSeq > 0) noteArrival(frame.from, frame.arrivalSeq, priority.city)
  }, [frame.arrivalSeq, frame.from, priority.city])

  useEffect(() => {
    const latest = stats.deliveries[0] ?? null
    if (!latest || latest === lastDelivery.current) return
    lastDelivery.current = latest
    pulseId.current += 1
    setPulse({ amount: latest.amount, kind: latest.kind, id: pulseId.current })
  }, [stats])

  useEffect(() => {
    if (!pulse) return
    const timeout = window.setTimeout(() => setPulse(null), 2600)
    return () => window.clearTimeout(timeout)
  }, [pulse])

  useEffect(() => {
    if (!cooling) return
    const timeout = window.setTimeout(() => {
      setCooling(false)
      setResupplied(false)
    }, resupplyCooldownMs)
    return () => window.clearTimeout(timeout)
  }, [cooling])

  const t = instruments(frame, stats)
  const displayGifts = useTweenedGifts(stats.gifts, reduced)
  const giftsText = reduced ? t.gifts : displayGifts.toLocaleString('en-US')
  const collectedText = stats.collected.toLocaleString('en-US')
  const deliveries = recentDeliveries(stats)
  const reserveFull = stats.reserve >= 100
  const reserveLow = stats.reserve < reserveLowThreshold
  const resupplyLabel = reserveFull ? h.reserveFull : cooling ? h.cooldown : h.resupply
  const resupplyTitle = reserveFull ? h.reserveFull : cooling ? h.cooldown : h.resupplyHint
  const statusText = resupplied ? h.resupplied : reserveFull ? h.reserveFull : ''
  const onResupply = () => {
    if (reserveFull || cooling) return
    resupply()
    setResupplied(true)
    setCooling(true)
  }
  const nextCity = localizeCity(frame.next, locale)
  const priorityCity = localizeCity(priority.city, locale)
  return (
    <aside className={'telemetry ' + (collapsed ? 'folded' : '')} aria-label={h.title}>
      <div className="panel instruments">
        <div className="hud-head flex items-center justify-between">
          <h2>
            <Activity size={18} />
            {h.title}
          </h2>
          <span className="online">
            <i />
            {h.online}
          </span>
          <button
            className="fold"
            aria-label={collapsed ? h.open : h.close}
            aria-expanded={!collapsed}
            onClick={() => collapse(!collapsed)}
          >
            <ChevronDown size={16} />
          </button>
        </div>
        <div className="radar-screen">
          <CrtRadarScope reduced={reduced} locale={locale} />
        </div>
        <div className="gifts">
          <div className="instrument-label">
            <Gift size={15} />
            {h.chinaDelivered}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <strong data-testid="china-delivered">{giftsText}</strong>
            {pulse?.kind === 'deliver' && (
              <span
                data-testid="delivery-pulse"
                aria-live="polite"
                style={{
                  color: '#ffd166',
                  font: '600 12px/1.15 var(--mono)',
                  whiteSpace: 'nowrap',
                  marginTop: 8,
                }}
              >
                +{pulse.amount.toLocaleString('en-US')}
              </span>
            )}
          </div>
        </div>
        <div className="gifts collected">
          <div className="instrument-label">
            <Coins size={15} />
            {h.collectedGifts}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <strong data-testid="collected-gifts">{collectedText}</strong>
            {pulse?.kind === 'collect' && (
              <span
                data-testid="collect-pulse"
                aria-live="polite"
                style={{
                  color: '#8fe3c2',
                  font: '600 12px/1.15 var(--mono)',
                  whiteSpace: 'nowrap',
                  marginTop: 8,
                }}
              >
                +{pulse.amount.toLocaleString('en-US')}
              </span>
            )}
          </div>
        </div>
        <div className="readouts">
          <div>
            <div className="instrument-label">
              <Gauge size={15} />
              {h.velocity}
            </div>
            <strong>
              {t.mach} <small>{h.mach}</small>
            </strong>
          </div>
          <div>
            <div className="instrument-label">
              <ArrowUpFromLine size={15} />
              {h.altitude}
            </div>
            <strong>
              {t.altitude} <small>{h.feet}</small>
            </strong>
          </div>
        </div>
        <div className="reserve">
          <div className="flex justify-between items-center">
            <div className="instrument-label">
              <Coins size={15} />
              {h.ingotReserve}
            </div>
            <b>{t.reserve}%</b>
          </div>
          <div
            className="reserve-meter"
            role="meter"
            aria-label={h.ingotReserve}
            aria-valuenow={t.reserve}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div style={{ width: t.reserve + '%' }} />
          </div>
          <div
            className="reserve-commands"
            style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 12 }}
          >
            <button
              type="button"
              data-testid="resupply-command"
              aria-label={resupplyLabel}
              title={resupplyTitle}
              disabled={reserveFull || cooling}
              onClick={onResupply}
              style={commandStyle}
            >
              {cooling ? h.cooldown : h.resupply}
            </button>
            <button
              type="button"
              data-testid="manual-deliver-command"
              aria-label={h.manualDeliverHint}
              title={h.manualDeliverHint}
              onClick={() => manualDeliver(frame.next, priority.city)}
              style={commandStyle}
            >
              {h.manualDeliver}
            </button>
          </div>
          {(statusText || reserveLow) && (
            <div
              style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 }}
              aria-live="polite"
            >
              {reserveLow && (
                <span data-testid="reserve-low" style={{ ...statusStyle, color: '#ffb27a' }}>
                  {h.reserveLow}
                </span>
              )}
              {statusText && (
                <span data-testid="resupply-status" style={{ ...statusStyle, color: '#ffd166' }}>
                  {statusText}
                </span>
              )}
            </div>
          )}
          {deliveries.length > 0 && (
            <section
              className="recent-deliveries"
              aria-label={h.recentDeliveries}
              data-testid="recent-deliveries"
              style={{
                marginTop: 14,
                paddingTop: 12,
                borderTop: '1px solid var(--line)',
              }}
            >
              <div className="instrument-label">
                <List size={13} />
                {h.recentDeliveries}
              </div>
              <ul
                style={{
                  listStyle: 'none',
                  margin: '8px 0 0',
                  padding: 0,
                  display: 'grid',
                  gap: 5,
                }}
              >
                {deliveries.map((record, index) => (
                  <li
                    key={`${record.city.code}-${index}`}
                    title={record.kind === 'collect' ? h.collectionHint : h.manualDeliverHint}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                      font: '500 11px/1.4 var(--mono)',
                      color: '#cfe0ef',
                    }}
                  >
                    <span dir="auto">{localizeCity(record.city, locale).name}</span>
                    <span
                      style={{
                        color: record.kind === 'collect' ? '#8fe3c2' : '#ffd166',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {record.kind === 'collect' ? h.collectMark : h.deliverMark}{' '}
                      +{record.amount.toLocaleString('en-US')}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
      <button className="panel next-card" title={h.track} onClick={onNext}>
        <div className="waypoint-caption">
          <div className="instrument-label">
            <Navigation size={14} />
            {h.next}
          </div>
          <div className="eta-label">
            <Clock3 size={13} />
            {h.eta}
          </div>
        </div>
        <div className="waypoint-line">
          <strong dir="auto">{nextCity.name}</strong>
          <span>{t.eta}</span>
        </div>
      </button>
      <div className="panel priority-card">
        <button onClick={onPriority} className="priority-main" title={h.details}>
          <div className="instrument-label">
            <Star size={14} fill="currentColor" />
            {h.priority}
          </div>
          <div className="priority-line">
            <strong dir="auto">{priorityCity.name}</strong>
            <span>·</span>
            <span>
              {h.for} <bdi>{priority.recipient}</bdi>
            </span>
          </div>
        </button>
        <button
          aria-label={stage.share}
          title={stage.share}
          onClick={share}
          className="link-control"
        >
          <Link2 size={17} />
        </button>
      </div>
      <button className="panel manifest" onClick={onManifest}>
        <List size={17} />
        {stage.manifest}
        <ChevronRight size={16} />
      </button>
    </aside>
  )
}
