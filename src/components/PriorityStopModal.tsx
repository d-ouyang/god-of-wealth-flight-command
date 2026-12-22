import { useState, type FormEvent } from 'react'
import {
  ChevronDown,
  Crosshair,
  Gift,
  Link2,
  MapPin,
  MapPinPlus,
  Navigation,
  UserRound,
} from 'lucide-react'
import { citiesFor, customCity, localizeCity, shanghai } from '../data/worldCities'
import { useLocale } from '../i18n/LocaleContext'
import { priorityLimits, type Priority } from '../store/flightStore'
import { PlannerDialog } from './PlannerDialog'

type Props = { priority: Priority; onClose: () => void; onLock: (priority: Priority) => void }

export function PriorityStopModal({ priority, onClose, onLock }: Props) {
  const { locale, messages } = useLocale()
  const copy = messages.plannerContent.editor
  const cities = citiesFor(locale)
  const isCustom = priority.city.code === 'CST'
  const [custom, setCustom] = useState(isCustom)
  const [destination, setDestination] = useState(isCustom ? localizeCity(shanghai, locale) : localizeCity(priority.city, locale))
  const [name, setName] = useState(isCustom ? priority.city.name : '')
  const [lat, setLat] = useState(isCustom ? String(priority.city.lat) : '')
  const [lng, setLng] = useState(isCustom ? String(priority.city.lng) : '')
  const [recipient, setRecipient] = useState(priority.recipient)
  const [gift, setGift] = useState(priority.gift)
  const [note, setNote] = useState(priority.note)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    for (const field of form.querySelectorAll<HTMLInputElement>('input[required]')) {
      if (!field.value.trim()) {
        field.setCustomValidity(copy.empty)
        field.reportValidity()
        return
      }
    }
    const city = custom ? customCity(name.trim(), Number(lat), Number(lng), locale) : destination
    onLock({ recipient: recipient.trim(), city, gift: gift.trim(), note: note.trim() })
  }

  return (
    <PlannerDialog
      id="np-priority-title"
      icon={<MapPinPlus size={23} />}
      onClose={onClose}
      closeLabel={copy.close}
      title={copy.title}
      kicker={copy.kicker}
    >
      <form
        className="np-form"
        onSubmit={submit}
        onInput={(e) => {
          if (e.target instanceof HTMLInputElement) e.target.setCustomValidity('')
        }}
      >
        <div className="np-fields">
          <label className="np-field">
            <span>{copy.recipient}</span>
            <span className="np-control">
              <UserRound size={16} />
              <input
                name="recipient"
                required
                maxLength={priorityLimits.recipient}
                placeholder={copy.recipientHint}
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                autoComplete="off"
                dir="auto"
              />
            </span>
          </label>
          <div className="np-field">
            <div className="np-split">
              <label htmlFor={custom ? 'np-city-name' : 'np-city'}>
                {custom ? copy.customName : copy.city}
              </label>
              <button className="np-location-toggle" type="button" onClick={() => setCustom(!custom)}>
                {custom ? <MapPin size={13} /> : <Crosshair size={13} />}
                {custom ? copy.list : copy.custom}
              </button>
            </div>
            <div className="np-control">
              <MapPin size={16} />
              {custom ? (
                <input
                  id="np-city-name"
                  required
                  name="city"
                  maxLength={priorityLimits.city}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={copy.customHint}
                  dir="auto"
                />
              ) : (
                <>
                  <select
                    id="np-city"
                    name="city"
                    value={localizeCity(destination, locale).name}
                    onChange={(e) => {
                      const next = cities.find((c) => c.name === e.target.value)
                      if (next) setDestination(next)
                      else setCustom(true)
                    }}
                  >
                    <option value="custom">{copy.customOption}</option>
                    {cities.map((city) => (
                      <option key={city.code} value={city.name}>
                        {city.name === city.country ? city.name : [city.name, city.country].join(', ')}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="np-arrow" size={16} />
                </>
              )}
            </div>
          </div>
          {custom && (
            <div className="np-coords">
              <label className="np-field">
                <span>{copy.lat}</span>
                <input
                  name="lat"
                  type="number"
                  required
                  min="-90"
                  max="90"
                  step="any"
                  placeholder={String(shanghai.lat)}
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                />
              </label>
              <label className="np-field">
                <span>{copy.lng}</span>
                <input
                  name="lng"
                  type="number"
                  required
                  min="-180"
                  max="180"
                  step="any"
                  placeholder={String(shanghai.lng)}
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                />
              </label>
            </div>
          )}
          <label className="np-field">
            <span>{copy.gift}</span>
            <span className="np-control">
              <Gift size={16} />
              <input
                name="gift"
                required
                value={gift}
                onChange={(e) => setGift(e.target.value)}
                placeholder={copy.giftHint}
                maxLength={priorityLimits.gift}
                dir="auto"
                autoComplete="off"
              />
            </span>
          </label>
          <label className="np-field">
            <span className="np-split">
              {copy.note}
              <span className="np-optional">{copy.optional}</span>
            </span>
            <textarea
              name="note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={priorityLimits.note}
              placeholder={copy.noteHint}
              dir="auto"
            />
          </label>
        </div>
        <div className="np-submit-area">
          <button className="np-submit" type="submit">
            <Navigation size={16} />
            {copy.lock}
          </button>
          <p className="np-share">
            <Link2 size={14} />
            {copy.sharing}
          </p>
        </div>
      </form>
    </PlannerDialog>
  )
}
