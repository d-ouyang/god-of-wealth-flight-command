import { useLayoutEffect, useRef, type MutableRefObject } from 'react'
import { LocateFixed, Minus, Plus, Rotate3D, Mouse, Timer, ScanLine } from 'lucide-react'
import { content } from '../content'
import { RadarGlobeEngine, type RadarEvents } from '../globe/radarGlobeEngine'
import type { Priority } from '../store/flightStore'
import type { Readout } from '../store/telemetry'
const c = content.stage
type Props = {
  engine: MutableRefObject<RadarGlobeEngine | null>
  priority: Priority
  events: RadarEvents
  reduced: boolean
  telemetry: Readout
  reset: () => void
}
export function GlobeCanvas({ engine, priority, events, reduced, telemetry, reset }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const latest = useRef(events)
  latest.current = events
  useLayoutEffect(() => {
    const render = (engine.current = new RadarGlobeEngine(
      host.current!,
      priority,
      {
        select: (city) => latest.current.select(city),
        mode: (m) => latest.current.mode(m),
        telemetry: (stats) => latest.current.telemetry(stats),
        arrived: (city) => latest.current.arrived(city),
      },
      reduced,
    ))
    return () => {
      render.dispose()
      engine.current = null
    }
  }, [])
  return (
    <>
      <div className="globe-surface" role="img" aria-label={c.name} ref={host} />
      <div className="status-corner">
        <div className="flight-title flex items-center">
          <span className="live-pill">
            <i />
            {c.live}
          </span>
          <h1>{c.flight}</h1>
        </div>
        <div className="elapsed">
          <Timer size={13} />
          {c.elapsed}
          <strong>{telemetry.elapsed}</strong>
        </div>
      </div>
      <div className="stage-actions">
        <button title={c.zoomIn} aria-label={c.zoomIn} onClick={() => engine.current?.zoomBy(1.25)}>
          <Plus size={18} />
        </button>
        <button title={c.zoomOut} aria-label={c.zoomOut} onClick={() => engine.current?.zoomBy(0.8)}>
          <Minus size={18} />
        </button>
        <button title={c.home} aria-label={c.home} onClick={reset}>
          <LocateFixed size={17} />
        </button>
      </div>
      <div className="stage-coords">
        <ScanLine size={15} />
        <span>{telemetry.location}</span>
      </div>
      <div className="stage-hints">
        <Rotate3D size={15} />
        {c.orbit}
        <i />
        <Mouse size={14} />
        {c.scroll}
      </div>
    </>
  )
}
