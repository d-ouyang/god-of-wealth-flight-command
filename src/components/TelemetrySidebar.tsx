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
import { useState } from 'react'
import { useLocale } from '../i18n/LocaleContext'
import { localizeCity } from '../data/worldCities'
import type { Priority } from '../store/flightStore'
import type { Readout } from '../store/telemetry'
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

export function TelemetrySidebar({
  priority,
  telemetry: t,
  frame,
  reduced,
  onPriority,
  onNext,
  onManifest,
  share,
}: HUDProps) {
  const [collapsed, collapse] = useState(false)
  const { locale, messages } = useLocale()
  const h = messages.content.hud
  const stage = messages.content.stage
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
            {h.gifts}
          </div>
          <strong>{t.gifts}</strong>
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
