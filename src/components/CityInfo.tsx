import { CloudSun, Crosshair, MapPin, Pencil, Star, X } from 'lucide-react'
import type { City } from '../data/worldCities'
import type { Priority } from '../store/flightStore'
import { formatCoords } from '../store/telemetry'
import { content } from '../content'
const c = content.stage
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
  const gold = city === priority.city
  return (
    <section className={'panel city-info ' + (gold ? 'gold-info' : '')} aria-label={c.location}>
      <button aria-label={c.close} className="info-x" onClick={close}>
        <X size={17} />
      </button>
      <div className="instrument-label">
        {gold ? <Star size={14} /> : <MapPin size={14} />}
        {gold ? c.priority : c.city} · {city.code}
      </div>
      <h2 dir="auto">{city.name}</h2>
      <p className="info-country">{city.country}</p>
      <p className="info-geo">
        <Crosshair size={13} />
        {formatCoords(city)}
      </p>
      <p className="info-weather">
        <CloudSun size={15} />
        {city.weather}
      </p>
      <div className="greeting">{gold && priority.note ? priority.note : city.greeting}</div>
      {gold && (
        <button className="info-edit" onClick={edit}>
          <Pencil size={13} />
          {c.edit}
        </button>
      )}
    </section>
  )
}
