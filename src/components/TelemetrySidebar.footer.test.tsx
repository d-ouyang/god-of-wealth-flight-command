import { cleanup, render, screen } from '@testing-library/react'
import { afterEach } from 'vitest'
import { describe, expect, it } from 'vitest'
import { LocaleProvider } from '../i18n/LocaleContext'
import { defaultPriorityFor } from '../store/flightStore'
import { instruments } from '../store/telemetry'
import { Flight } from '../globe/flightArcs'
import { TelemetrySidebar } from './TelemetrySidebar'

describe('telemetry footer', () => {
  afterEach(() => cleanup())
  it('does not render the template credit', () => {
    const priority = defaultPriorityFor('zh')
    const frame = new Flight(priority).frame()
    render(
      <LocaleProvider locale="zh" setLocale={() => undefined}>
        <TelemetrySidebar
          priority={priority}
          reduced
          telemetry={instruments(frame)}
          frame={frame}
          onNext={() => undefined}
          onPriority={() => undefined}
          onManifest={() => undefined}
          share={() => undefined}
        />
      </LocaleProvider>,
    )
    expect(screen.queryByText('Template by VibeFather')).not.toBeInTheDocument()
    expect(screen.getByText('中国投放')).toBeInTheDocument()
    expect(screen.getByText('全球搜刮')).toBeInTheDocument()
    expect(screen.getByText('金元宝储备')).toBeInTheDocument()
    expect(screen.getByText('Mach')).toBeInTheDocument()
  })
})
