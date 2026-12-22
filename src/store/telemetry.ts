import { type FlightFrame } from '../globe/flightArcs'
import { coordinates } from '../globe/math'
const digits = (n: number) => Math.floor(n).toString().padStart(2, '0')
export function timer(n: number, long = false) {
  return (long ? digits(n / 3600) + ':' : '') + digits((n % 3600) / 60) + ':' + digits(n % 60)
}
export function formatCoords({ lat, lng }: { lat: number; lng: number }) {
  return (
    Math.abs(lat).toFixed(2) +
    '°' +
    (lat >= 0 ? 'N' : 'S') +
    '  ' +
    Math.abs(lng).toFixed(2) +
    '°' +
    (lng >= 0 ? 'E' : 'W')
  )
}
export function instruments(frame: FlightFrame) {
  const t = frame.elapsed
  return {
    gifts: Math.floor(2418920410 + t * 32746 + 1403 * Math.sin(t / 2)).toLocaleString('en-US'),
    mach: (8.42 + 0.14 * Math.sin(t * 0.42) + 0.03 * Math.sin(t * 1.65)).toFixed(2),
    altitude: Math.round(32480 + 425 * Math.sin(t * 0.22) + 45 * Math.sin(t * 0.7)).toLocaleString(
      'en-US',
    ),
    reserve: 94 - (Math.floor(t / 93) % 21),
    location: formatCoords(coordinates(frame.pos)),
    elapsed: timer(t, true),
    eta: timer(Math.ceil(frame.eta)),
  }
}
export type Readout = ReturnType<typeof instruments>
