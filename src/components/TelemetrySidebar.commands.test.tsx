import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LocaleProvider } from '../i18n/LocaleContext'
import { defaultPriorityFor, type Priority } from '../store/flightStore'
import { getMissionStats, resetMissionStats, resupply } from '../store/missionStatsStore'
import { reserveLowThreshold } from '../store/missionStats'
import { Flight, type FlightFrame } from '../globe/flightArcs'
import { instruments } from '../store/telemetry'
import { TelemetrySidebar } from './TelemetrySidebar'

function element(
  frame: FlightFrame,
  priority: Priority,
  reduced: boolean,
  locale: 'zh' | 'en',
  children?: React.ReactNode,
) {
  return (
    <LocaleProvider locale={locale} setLocale={() => undefined}>
      <TelemetrySidebar
        priority={priority}
        reduced={reduced}
        telemetry={instruments(frame)}
        frame={frame}
        onNext={() => undefined}
        onPriority={() => undefined}
        onManifest={() => undefined}
        share={() => undefined}
      />
      {children}
    </LocaleProvider>
  )
}

function renderSidebar(
  frame: FlightFrame,
  priority: Priority,
  reduced = true,
  locale: 'zh' | 'en' = 'zh',
  children?: React.ReactNode,
) {
  return render(element(frame, priority, reduced, locale, children))
}

function giftText() {
  return document.querySelector('.gifts strong')?.textContent
}

describe('telemetry reserve commands', () => {
  beforeEach(() => {
    window.localStorage.clear()
    resetMissionStats()
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('adds ingots, shows success feedback and enters a cooldown', () => {
    vi.useFakeTimers()
    const priority = defaultPriorityFor('zh')
    const frame = new Flight(priority).frame()
    renderSidebar(frame, priority)

    const button = screen.getByRole('button', { name: '添元宝' })
    expect(button).toHaveAttribute('title', '补充金元宝储备')
    act(() => fireEvent.click(button))

    expect(getMissionStats().reserve).toBe(99)
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '99')
    expect(screen.getByTestId('resupply-status')).toHaveTextContent('储备已补充')
    const cooling = screen.getByRole('button', { name: '冷却中' })
    expect(cooling).toBeDisabled()
    expect(cooling).toHaveAttribute('title', '冷却中')

    act(() => fireEvent.click(cooling))
    expect(getMissionStats().reserve).toBe(99)

    act(() => vi.advanceTimersByTime(2000))
    expect(screen.getByRole('button', { name: '添元宝' })).toBeEnabled()
    act(() => fireEvent.click(screen.getByRole('button', { name: '添元宝' })))
    expect(getMissionStats().reserve).toBe(100)
  })

  it('disables resupply when the reserve is full', () => {
    resupply(100)
    const priority = defaultPriorityFor('zh')
    renderSidebar(new Flight(priority).frame(), priority)

    const button = screen.getByRole('button', { name: '储备已满' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('title', '储备已满')
    expect(screen.getByTestId('resupply-status')).toHaveTextContent('储备已满')
    fireEvent.click(button)
    expect(getMissionStats().reserve).toBe(100)
  })

  it('manually delivers to the next waypoint with a manual record', () => {
    const priority = defaultPriorityFor('zh')
    const frame = new Flight(priority).frame()
    renderSidebar(frame, priority)

    const before = getMissionStats().gifts
    const button = screen.getByRole('button', { name: '向下一航点投放元宝' })
    expect(button).toHaveTextContent('立即投放')
    fireEvent.click(button)

    const stats = getMissionStats()
    const latest = stats.deliveries[0]
    expect(latest.manual).toBe(true)
    expect(latest.city.code).toBe(frame.next.code)
    expect(latest.kind).toBe('deliver')
    expect(stats.gifts).toBeGreaterThan(before)
    expect(screen.getByTestId('recent-deliveries')).toHaveTextContent('投放')
  })

  it('warns when the reserve drops below the low threshold', () => {
    resupply(reserveLowThreshold - 1 - getMissionStats().reserve)
    const priority = defaultPriorityFor('zh')
    const view = renderSidebar(new Flight(priority).frame(), priority)

    expect(screen.getByTestId('reserve-low')).toHaveTextContent('储备偏低')
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '19')
    expect(view.container.querySelector('.reserve-commands')).not.toBeNull()
  })

  it('localizes the new commands and keeps instrument labels', () => {
    const priority = defaultPriorityFor('zh')
    renderSidebar(new Flight(priority).frame(), priority, true, 'en')

    expect(screen.getByRole('button', { name: 'Add Ingots' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dispatch ingots to the next waypoint' })).toHaveTextContent(
      'Deliver Now',
    )
    expect(screen.getByText('Mach')).toBeInTheDocument()
    expect(screen.getByText('ETA')).toBeInTheDocument()
    expect(screen.getByText('ft')).toBeInTheDocument()
    expect(screen.getByText('500 NM')).toBeInTheDocument()
  })
})

describe('gifts number tween', () => {
  const frames: FrameRequestCallback[] = []
  let clock = 0
  const cancel = vi.fn()

  beforeEach(() => {
    window.localStorage.clear()
    resetMissionStats()
    frames.length = 0
    clock = 0
    cancel.mockClear()
    vi.spyOn(performance, 'now').mockImplementation(() => clock)
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      frames.push(cb)
      return frames.length
    })
    vi.stubGlobal('cancelAnimationFrame', cancel)
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  // CrtRadarScope also schedules its own `animate` frames; only drive the tween.
  function tweenFrames() {
    return frames.filter((cb) => cb.name === 'tweenStep')
  }

  function advance(ms: number) {
    clock = ms
    act(() => {
      const pending = frames.splice(0)
      for (const cb of pending) if (cb.name === 'tweenStep') cb(ms)
    })
  }

  it('tweens from the old value to the new value in about 600ms', () => {
    const priority = defaultPriorityFor('zh')
    const frame = new Flight(priority).frame()
    const start = getMissionStats().gifts
    renderSidebar(frame, priority, false)

    expect(giftText()).toBe(start.toLocaleString('en-US'))
    expect(tweenFrames()).toHaveLength(0)

    fireEvent.click(screen.getByRole('button', { name: '向下一航点投放元宝' }))
    const target = getMissionStats().gifts
    expect(target).toBeGreaterThan(start)
    expect(giftText()).toBe(start.toLocaleString('en-US'))

    advance(300)
    const middle = Number((giftText() ?? '').replace(/,/g, ''))
    expect(middle).toBeGreaterThan(start)
    expect(middle).toBeLessThan(target)

    advance(600)
    expect(giftText()).toBe(target.toLocaleString('en-US'))
    expect(tweenFrames()).toHaveLength(0)
  })

  it('jumps immediately when reduced motion is on', () => {
    const priority = defaultPriorityFor('zh')
    const frame = new Flight(priority).frame()
    renderSidebar(frame, priority, true)

    fireEvent.click(screen.getByRole('button', { name: '向下一航点投放元宝' }))
    expect(giftText()).toBe(getMissionStats().gifts.toLocaleString('en-US'))
    expect(tweenFrames()).toHaveLength(0)
  })

  it('cancels the animation frame when unmounted mid-tween', () => {
    const priority = defaultPriorityFor('zh')
    const frame = new Flight(priority).frame()
    const view = renderSidebar(frame, priority, false)
    fireEvent.click(screen.getByRole('button', { name: '向下一航点投放元宝' }))
    expect(tweenFrames().length).toBeGreaterThan(0)
    view.unmount()
    expect(cancel).toHaveBeenCalled()
  })
})
