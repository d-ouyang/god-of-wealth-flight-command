import { useEffect, useRef, useSyncExternalStore } from 'react'
import { ChevronRight, CircleDot, Gift, ListOrdered, Navigation, Star } from 'lucide-react'
import { useLocale } from '../i18n/LocaleContext'
import { localizeCity, type City } from '../data/worldCities'
import type { Priority } from '../store/flightStore'
import { flightRoute } from '../globe/flightArcs'
import {
  getRouteModeState,
  routeModes,
  setRouteMode,
  subscribeRouteMode,
  type RouteMode,
} from '../globe/routeMode'
import { PlannerDialog } from './PlannerDialog'

type Props = {
  priority: Priority
  onClose: () => void
  route: City[]
  nextIndex: number
  onSelect: (city: City) => void
}

export function FlightManifest({ priority, onClose, route, nextIndex, onSelect }: Props) {
  const { locale, messages } = useLocale()
  const copy = messages.plannerContent.manifest
  const routeState = useSyncExternalStore(subscribeRouteMode, getRouteModeState)
  const shownRoute = routeState.mode === 'global' && !routeState.override ? route : flightRoute(priority)
  const shownPriority = { ...priority, city: localizeCity(priority.city, locale) }
  const activeRow = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    activeRow.current?.scrollIntoView({ block: 'nearest' })
  }, [])

  function select(city: City) {
    onClose()
    onSelect(city)
  }

  return (
    <PlannerDialog
      drawer
      id="np-manifest-title"
      icon={<ListOrdered size={22} />}
      onClose={onClose}
      closeLabel={copy.close}
      title={copy.title}
      kicker={copy.kicker}
    >
      <div className="np-route-head">
        <button type="button" className="np-route-gift" onClick={() => select(priority.city)}>
          <Gift size={19} />
          <span>
            <strong>
              {copy.for} <bdi>{priority.recipient}</bdi> · <bdi>{shownPriority.city.name}</bdi>
            </strong>
            <span dir="auto">{priority.gift}</span>
          </span>
          <ChevronRight size={17} />
        </button>
        <div className="np-split np-route-info">
          <span>
            {shownRoute.length} {copy.count}
          </span>
          <span>
            <CircleDot size={13} /> {shownRoute[nextIndex]?.code} · {copy.active}
          </span>
        </div>
        <label className="np-field" style={{ marginTop: 12 }}>
          <span>{messages.content.command.routeMode}</span>
          <select
            value={routeState.mode}
            onChange={(e) => setRouteMode(e.target.value as RouteMode)}
          >
            {messages.content.stage.routeModes.map((label, i) => (
              <option key={routeModes[i]} value={routeModes[i]}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ol className="np-log">
        {shownRoute.map((city, index) => {
          const shown = localizeCity(city, locale)
          const isPriority = city.code === priority.city.code
          const active = index === nextIndex
          const departed = index === (nextIndex + shownRoute.length - 1) % shownRoute.length
          return (
            <li key={city.code + index}>
              <button
                type="button"
                className={'np-row' + (active ? ' np-enroute' : '') + (isPriority ? ' np-gold' : '')}
                ref={active ? activeRow : undefined}
                onClick={() => select(city)}
              >
                <span className="np-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="np-stop-icon" aria-hidden="true">
                  {isPriority ? (
                    <Star size={15} fill="currentColor" />
                  ) : active ? (
                    <Navigation size={15} />
                  ) : (
                    <i />
                  )}
                </span>
                <span className="np-label">
                  <strong dir="auto">{shown.name}</strong>
                  <span>{shown.weather}</span>
                </span>
                <span className="np-status">
                  {active
                    ? copy.active
                    : isPriority
                      ? copy.priority
                      : departed
                        ? copy.departure
                        : city.code}
                </span>
                <ChevronRight size={14} />
              </button>
            </li>
          )
        })}
      </ol>
      <div className="np-log-end">{copy.summary}</div>
    </PlannerDialog>
  )
}
