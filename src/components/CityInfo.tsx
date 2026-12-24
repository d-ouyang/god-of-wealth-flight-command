import { useSyncExternalStore } from 'react'
import { CloudSun, Crosshair, MapPin, Navigation, Pencil, Star, X } from 'lucide-react'
import { localizeCity, type City } from '../data/worldCities'
import type { Priority } from '../store/flightStore'
import { formatCoords } from '../store/telemetry'
import { useLocale } from '../i18n/LocaleContext'
import { getRouteModeState, sameCity, setNextStop, subscribeRouteMode } from '../globe/routeMode'
export function CityInfo({
  city,
  priority,
  close,
  edit,
}: {
  city: City
  priority: Priority
  close: () => void
  edit: () => void
}) {
  const { locale, messages } = useLocale()
  const c = messages.content.stage
  const routeState = useSyncExternalStore(subscribeRouteMode, getRouteModeState)
  const isNextStop = !!routeState.override && sameCity(routeState.override.city, city)
  const shown = localizeCity(city, locale)
  const gold = city.code === priority.city.code && city.lat === priority.city.lat && city.lng === priority.city.lng
  return (
    <section className={'panel city-info ' + (gold ? 'gold-info' : '')} aria-label={c.location}>
      <button aria-label={c.close} className="info-x" onClick={close}>
        <X size={17} />
      </button>
      <div className="instrument-label">
        {gold ? <Star size={14} /> : <MapPin size={14} />}
        {gold ? c.priority : c.city} · {city.code}
      </div>
      <h2 dir="auto">{shown.name}</h2>
      <p className="info-country">{shown.country}</p>
      <p className="info-geo">
        <Crosshair size={13} />
        {formatCoords(city)}
      </p>
      <p className="info-weather">
        <CloudSun size={15} />
        {shown.weather}
      </p>
      <div className="greeting">{gold && priority.note ? priority.note : shown.greeting}</div>
      {gold && (
        <button className="info-edit" onClick={edit}>
          <Pencil size={13} />
          {c.edit}
        </button>
      )}
      <button
        className="info-edit"
        aria-pressed={isNextStop}
        onClick={() => setNextStop(city)}
      >
        <Navigation size={13} />
        {c.setNextStop}
      </button>
    </section>
  )
}
