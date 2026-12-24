import { cityContent } from '../content'
import type { Locale } from '../i18n/locale'
import { getMessages } from '../i18n/messages'

export type City = {
  name: string
  country: string
  lat: number
  lng: number
  greeting: string
  weather: string
  code: string
}

function city(code: keyof typeof cityContent, lat: number, lng: number): City {
  const [name, country, greeting, weather] = cityContent[code]
  return { code, name, country, lat, lng, greeting, weather }
}

const coordinates: Partial<Record<keyof typeof cityContent, readonly [number, number]>> = {
  NYC: [40.7128, -74.006],
  LON: [51.5074, -0.1278],
  REK: [64.1466, -21.9426],
  OSL: [59.9139, 10.7522],
  PAR: [48.8566, 2.3522],
  IST: [41.0082, 28.9784],
  CAI: [30.0444, 31.2357],
  CPT: [-33.9249, 18.4241],
  DXB: [25.2048, 55.2708],
  BOM: [19.076, 72.8777],
  DEL: [28.6139, 77.209],
  BKK: [13.7563, 100.5018],
  SIN: [1.3521, 103.8198],
  SYD: [-33.8688, 151.2093],
  TPE: [25.033, 121.5654],
  HKG: [22.3193, 114.1694],
  SHA: [31.2304, 121.4737],
  PEK: [39.9042, 116.4074],
  SEL: [37.5665, 126.978],
  TYO: [35.6762, 139.6503],
  ANC: [61.2181, -149.9003],
  YVR: [49.2827, -123.1207],
  LAX: [34.0522, -118.2437],
  MEX: [19.4326, -99.1332],
  BUE: [-34.6037, -58.3816],
  SAO: [-23.5505, -46.6333],
  CHI: [41.8781, -87.6298],
  MNL: [14.5995, 120.9842],
  JKT: [-6.2088, 106.8456],
  MEL: [-37.8136, 144.9631],
  CAN: [23.1291, 113.2644],
  SZX: [22.5431, 114.0579],
  CTU: [30.5728, 104.0668],
  HGH: [30.2741, 120.1551],
  XIY: [34.3416, 108.9398],
  CKG: [29.563, 106.5516],
  WUH: [30.5928, 114.3055],
  NKG: [32.0603, 118.7969],
  HRB: [45.8038, 126.5349],
  URC: [43.8256, 87.6168],
  LXA: [29.652, 91.1721],
  KMG: [25.0389, 102.7183],
  SYX: [18.2528, 109.5119],
  HET: [40.8426, 111.7492],
  LHW: [36.0611, 103.8343],
  XMN: [24.4798, 118.0894],
}

function routeCity(code: keyof typeof cityContent): City {
  const coords = coordinates[code]
  if (!coords) throw new Error(`Missing coordinates for ${code}`)
  return city(code, coords[0], coords[1])
}

function buildRoute(codes: (keyof typeof cityContent)[]): City[] {
  return codes.map(routeCity)
}

export const routeCities: City[] = buildRoute([
  'NYC', 'LON', 'REK', 'OSL', 'PAR', 'IST', 'CAI', 'CPT', 'DXB',
  'BOM', 'DEL', 'KMG', 'BKK', 'SIN', 'SYD', 'TPE', 'HKG', 'CAN',
  'SZX', 'SYX', 'XMN', 'HGH', 'SHA', 'NKG', 'HET', 'PEK', 'LHW',
  'XIY', 'URC', 'LXA', 'HRB', 'SEL', 'TYO', 'ANC', 'YVR', 'LAX',
  'MEX', 'BUE', 'SAO', 'CHI',
])

export const eastAsiaCities: City[] = buildRoute([
  'SHA', 'HGH', 'PEK', 'HET', 'HRB', 'SEL', 'TYO', 'TPE', 'HKG', 'CAN',
  'SYX', 'KMG', 'LXA', 'URC', 'MNL', 'BKK', 'SIN', 'JKT', 'SYD', 'MEL',
])

export const expressCities: City[] = buildRoute([
  'NYC', 'LON', 'PAR', 'CAI', 'DXB', 'BOM', 'SIN', 'SHA', 'TYO', 'SYD', 'LAX', 'SAO',
])

// 华北 → 东北 → 华东 → 东南 → 华南 → 华中 → 西部 → 青藏 → 西北：只经停中国城市
export const chinaFocusCities: City[] = buildRoute([
  'PEK', 'HET', 'HRB', 'NKG', 'SHA', 'HGH', 'XMN', 'TPE', 'HKG', 'SZX',
  'CAN', 'SYX', 'WUH', 'CKG', 'CTU', 'KMG', 'LXA', 'LHW', 'XIY', 'URC',
])

export const routeCitiesByMode = {
  global: routeCities,
  'east-asia': eastAsiaCities,
  express: expressCities,
  'china-focus': chinaFocusCities,
}

export const toronto = city('YYZ', 43.6532, -79.3832)
export const shanghai = city('SHA', 31.2304, 121.4737)

const extraSelectableCities: City[] = [
  toronto,
  city('AMS', 52.3676, 4.9041),
  city('AKL', -36.8509, 174.7645),
  city('BKK', 13.7563, 100.5018),
  city('BCN', 41.3874, 2.1686),
  city('BER', 52.52, 13.405),
  city('BOG', 4.711, -74.0721),
  city('BOS', 42.3601, -71.0589),
  city('CPH', 55.6761, 12.5683),
  city('DEL', 28.6139, 77.209),
  city('DUB', 53.3498, -6.2603),
  city('EDI', 55.9533, -3.1883),
  city('HEL', 60.1699, 24.9384),
  city('HKG', 22.3193, 114.1694),
  city('HNL', 21.3069, -157.8583),
  city('IST', 41.0082, 28.9784),
  city('JKT', -6.2088, 106.8456),
  city('LOS', 6.5244, 3.3792),
  city('LIM', -12.0464, -77.0428),
  city('LIS', 38.7223, -9.1393),
  city('MAD', 40.4168, -3.7038),
  city('MNL', 14.5995, 120.9842),
  city('MEL', -37.8136, 144.9631),
  city('MIA', 25.7617, -80.1918),
  city('YUL', 45.5017, -73.5673),
  city('NBO', -1.2921, 36.8219),
  city('PEK', 39.9042, 116.4074),
  city('PRG', 50.0755, 14.4378),
  city('RIO', -22.9068, -43.1729),
  city('ROM', 41.9028, 12.4964),
  city('RVN', 66.5039, 25.7294),
  city('SFO', 37.7749, -122.4194),
  city('SCL', -33.4489, -70.6693),
  city('SEA', 47.6062, -122.3321),
  shanghai,
  city('STO', 59.3293, 18.0686),
  city('TPE', 25.033, 121.5654),
  city('VIE', 48.2082, 16.3738),
  city('WAW', 52.2297, 21.0122),
  city('WAS', 38.9072, -77.0369),
  city('ZRH', 47.3769, 8.5417),
  routeCity('CTU'),
  routeCity('CKG'),
  routeCity('WUH'),
]

export const selectableCities: City[] = [
  ...new Map([...routeCities, ...extraSelectableCities].map((c) => [c.code, c])).values(),
].sort((a, b) => a.name.localeCompare(b.name, 'en'))

export function customCity(name: string, lat: number, lng: number, locale: Locale = 'en'): City {
  return { name, lat, lng, code: 'CST', ...getMessages(locale).plannerContent.custom }
}

export function localizeCity(city: City, locale: Locale): City {
  if (city.code === 'CST') {
    return { ...city, ...getMessages(locale).plannerContent.custom }
  }
  const entry = getMessages(locale).cityContent[city.code as keyof typeof cityContent]
  if (!entry) return city
  const [name, country, greeting, weather] = entry
  return { ...city, name, country, greeting, weather }
}

export function citiesFor(locale: Locale): City[] {
  return selectableCities
    .map((city) => localizeCity(city, locale))
    .sort((a, b) => a.name.localeCompare(b.name, locale === 'zh' ? 'zh' : 'en'))
}
