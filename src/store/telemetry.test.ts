import { createElement } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { defaultPriorityFor, type Priority } from './flightStore'
import { applyArrival, collectionAmount, initialStats, reserveCost, arrivalYield } from './missionStats'
import { noteArrival, resetMissionStats } from './missionStatsStore'
import { instruments } from './telemetry'
import { Flight, type FlightFrame } from '../globe/flightArcs'
import type { City } from '../data/worldCities'
import type { Locale } from '../i18n/locale'
import { LocaleProvider } from '../i18n/LocaleContext'
import { localizeCity, routeCities, shanghai } from '../data/worldCities'
import { TelemetrySidebar } from '../components/TelemetrySidebar'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const tokyo = routeCities.find((city) => city.code === 'TYO')!

describe('instruments', () => {
  it('keeps the legacy elapsed-based formula when stats are omitted', () => {
    const priority = defaultPriorityFor('zh')
    const frame = new Flight(priority).frame()
    const readout = instruments(frame)
    expect(readout.gifts).toBe('2,418,920,410')
    expect(readout.reserve).toBe(94)
    expect(readout.mach).toMatch(/^\d+\.\d{2}$/)
    expect(readout.eta).toMatch(/^\d{2}:\d{2}$/)
    expect(readout.elapsed).toMatch(/^\d{2}:\d{2}:\d{2}$/)
    expect(readout.location).toContain('°')

    const later = { ...frame, elapsed: 100 }
    expect(instruments(later).gifts).toBe(
      Math.floor(2418920410 + 100 * 32746 + 1403 * Math.sin(50)).toLocaleString('en-US'),
    )
    expect(instruments(later).reserve).toBe(94 - (Math.floor(100 / 93) % 21))
  })

  it('uses real delivery stats for gifts and reserve while keeping other fields unchanged', () => {
    const priority = defaultPriorityFor('zh')
    const frame = new Flight(priority).frame()
    const stats = applyArrival(initialStats(), frame.from, priority.city)
    const legacy = instruments(frame)
    const readout = instruments(frame, stats)
    const expectedAmount = arrivalYield(frame.from, priority.city)

    expect(readout.gifts).toBe((2418920410 + expectedAmount).toLocaleString('en-US'))
    expect(readout.reserve).toBe(94 - reserveCost(expectedAmount))
    expect(readout.mach).toBe(legacy.mach)
    expect(readout.altitude).toBe(legacy.altitude)
    expect(readout.location).toBe(legacy.location)
    expect(readout.elapsed).toBe(legacy.elapsed)
    expect(readout.eta).toBe(legacy.eta)
  })
})

function advanceToArrival(flight: Flight) {
  const before = flight.frame()
  let delivered: City | undefined
  for (let i = 0; i < 300 && !delivered; i++) delivered = flight.step(1)
  if (!delivered) throw new Error('flight did not arrive')
  return { before, delivered, after: flight.frame() }
}

function sidebarElement(frame: FlightFrame, priority: Priority, locale: Locale) {
  const sidebar = createElement(TelemetrySidebar, {
    priority,
    reduced: true,
    telemetry: instruments(frame),
    frame,
    onNext: () => undefined,
    onPriority: () => undefined,
    onManifest: () => undefined,
    share: () => undefined,
  })
  return createElement(LocaleProvider, {
    locale,
    setLocale: () => undefined,
    children: sidebar,
  })
}

function renderSidebar(frame: FlightFrame, priority: Priority, locale: Locale = 'zh') {
  return render(sidebarElement(frame, priority, locale))
}

describe('live telemetry sidebar', () => {
  beforeEach(() => {
    window.localStorage.clear()
    resetMissionStats()
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('updates gifts, reserve, pulse and recent deliveries when the arrival sequence advances', () => {
    vi.useFakeTimers()
    const priority = defaultPriorityFor('zh')
    const flight = new Flight(priority)
    const initial = flight.frame()
    const view = renderSidebar(initial, priority)

    expect(view.container.querySelector('.gifts strong')?.textContent).toBe('2,418,920,410')
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '94')
    expect(screen.queryByText('最近派送')).not.toBeInTheDocument()

    const { delivered, after } = advanceToArrival(flight)
    expect(after.arrivalSeq).toBe(1)
    expect(after.arrivalSeq).not.toBe(initial.arrivalSeq)
    expect(after.from.code).toBe(delivered.code)
    view.rerender(sidebarElement(after, priority, 'zh'))

    const amount = arrivalYield(after.from, priority.city)
    expect(view.container.querySelector('.gifts strong')?.textContent).toBe(
      (2418920410 + amount).toLocaleString('en-US'),
    )
    expect(screen.getByRole('meter')).toHaveAttribute(
      'aria-valuenow',
      String(94 - reserveCost(amount)),
    )
    expect(screen.getByText('最近派送')).toBeInTheDocument()
    expect(screen.getByTestId('delivery-pulse')).toHaveTextContent(
      '+' + amount.toLocaleString('en-US'),
    )
    const recent = screen.getByTestId('recent-deliveries')
    expect(recent).toHaveTextContent(localizeCity(after.from, 'zh').name)
    expect(recent).toHaveTextContent('+' + amount.toLocaleString('en-US'))
    expect(screen.getByText('Mach')).toBeInTheDocument()
    expect(screen.getByText('ETA')).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(2700))
    expect(screen.queryByTestId('delivery-pulse')).not.toBeInTheDocument()
    expect(screen.getByTestId('recent-deliveries')).toBeInTheDocument()
  })

  it('keeps China deliveries and worldwide collections as two separate totals', () => {
    const priority = defaultPriorityFor('zh')
    const flight = new Flight(priority)
    renderSidebar(flight.frame(), priority, 'zh')
    expect(screen.getByText('中国投放')).toBeInTheDocument()
    expect(screen.getByText('全球搜刮')).toBeInTheDocument()
    expect(screen.getByTestId('china-delivered')).toHaveTextContent('2,418,920,410')
    expect(screen.getByTestId('collected-gifts')).toHaveTextContent('0')

    act(() => {
      noteArrival(shanghai, 1)
    })
    const chinaTotal = 2418920410 + arrivalYield(shanghai)
    expect(screen.getByTestId('china-delivered')).toHaveTextContent(chinaTotal.toLocaleString('en-US'))
    expect(screen.getByTestId('collected-gifts')).toHaveTextContent('0')
    expect(screen.getByTestId('delivery-pulse')).toHaveTextContent(
      '+' + arrivalYield(shanghai).toLocaleString('en-US'),
    )

    act(() => {
      noteArrival(tokyo, 2)
    })
    expect(screen.getByTestId('china-delivered')).toHaveTextContent(chinaTotal.toLocaleString('en-US'))
    expect(screen.getByTestId('collected-gifts')).toHaveTextContent(
      collectionAmount(tokyo).toLocaleString('en-US'),
    )
    expect(screen.getByTestId('collect-pulse')).toHaveTextContent(
      '+' + collectionAmount(tokyo).toLocaleString('en-US'),
    )
    expect(screen.queryByTestId('delivery-pulse')).not.toBeInTheDocument()
  })

  it('keeps only the three most recent deliveries across four arrivals', () => {
    vi.useFakeTimers()
    const priority = defaultPriorityFor('zh')
    const flight = new Flight(priority)
    const view = renderSidebar(flight.frame(), priority)
    const visited: City[] = []

    for (let i = 0; i < 4; i++) {
      const { after } = advanceToArrival(flight)
      visited.push(after.from)
      view.rerender(sidebarElement(after, priority, 'zh'))
    }

    const rows = screen.getByTestId('recent-deliveries').querySelectorAll('li')
    expect(rows).toHaveLength(3)
    expect(rows[0]).toHaveTextContent(localizeCity(visited[3], 'zh').name)
    expect(rows[1]).toHaveTextContent(localizeCity(visited[2], 'zh').name)
    expect(rows[2]).toHaveTextContent(localizeCity(visited[1], 'zh').name)
    expect(screen.getByTestId('recent-deliveries')).not.toHaveTextContent(
      localizeCity(visited[0], 'zh').name,
    )
  })

  it('localizes recent delivery labels and city names when switching language', () => {
    const priority = defaultPriorityFor('zh')
    const flight = new Flight(priority)
    let frame = flight.frame()
    const view = renderSidebar(frame, priority, 'zh')
    for (let i = 0; i < 2; i++) {
      frame = advanceToArrival(flight).after
      view.rerender(sidebarElement(frame, priority, 'zh'))
    }
    const delivered = frame.from
    expect(screen.getByText('最近派送')).toBeInTheDocument()
    expect(screen.getByTestId('recent-deliveries')).toHaveTextContent(
      localizeCity(delivered, 'zh').name,
    )

    view.rerender(sidebarElement(frame, priority, 'en'))
    expect(screen.getByText('Recent Deliveries')).toBeInTheDocument()
    expect(screen.getByText('Delivered in China')).toBeInTheDocument()
    expect(screen.getByText('Collected Worldwide')).toBeInTheDocument()
    expect(screen.getByText('Gold Ingot Reserve')).toBeInTheDocument()
    expect(screen.getByTestId('recent-deliveries')).toHaveTextContent(
      localizeCity(delivered, 'en').name,
    )
  })
})
