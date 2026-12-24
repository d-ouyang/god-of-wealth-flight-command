import { polarCurtain } from './polarCurtain'
import { OrthographicCamera, Vector3 } from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { type City, localizeCity, shanghai } from '../data/worldCities'
import type { Locale } from '../i18n/locale'
import type { Priority } from '../store/flightStore'
import { blendDirections, clamp, locationVector, type Projection } from './math'
import { Flight, type FlightFrame, drawRoutes } from './flightArcs'
import {
  clearRouteLegProvider,
  sameCity,
  setRouteLegProvider,
  subscribeRouteMode,
  type RouteLeg,
} from './routeMode'
import { RadarScene } from './scene'
import { drawOrbit, starfield } from './starfield'
import { drawCities, pickBeacon, drawCollect, drawDrop, type Marker } from './beacons'
import { cityBehavior, type CityBehavior } from './cityBehavior'
import { autoFocusZoom, createAutoFocusState, stepAutoFocus, type AutoFocusState } from './autoFocus'
import { isChinaPoint } from '../data/chinaRegion'
import { drawContrail, pose, flightBadge } from './flightBuilder'

export function globalOrbitLook(city: City) {
  if (city.code === shanghai.code) return { lat: 24, lng: 140 }
  return { lat: clamp(city.lat * 0.75, -62, 62), lng: city.lng + 19 }
}

export function zenithLook(city: City) {
  return { lat: clamp(city.lat + 18, -62, 62), lng: city.lng }
}

export type CameraMode = 0 | 1 | 2 | 3
export type ArrivalEvent = { city: City; seq: number; kind: CityBehavior }
export type RadarEvents = {
  telemetry: (frame: FlightFrame) => void
  select: (city: City | null) => void
  arrived: (event: ArrivalEvent) => void
  mode: (mode: CameraMode) => void
}
export class RadarGlobeEngine {
  private camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 20)
  private controls: OrbitControls
  private scene: RadarScene
  private background = document.createElement('canvas')
  private stars = document.createElement('canvas')
  private space = document.createElement('canvas')
  private hud = document.createElement('canvas')
  private feed = document.createElement('canvas')
  private recording = false
  private w = 1
  private h = 1
  private r = 1
  private ratio = Math.min(window.devicePixelRatio, 1.5)
  private markers: Marker[] = []
  private observer: ResizeObserver
  private mode: CameraMode = 0
  private focus: City | null = null
  private hover: City | null = null
  private down?: { x: number; y: number }
  private motion?: { dir: Vector3; start: Vector3; at: number; toZoom: number; fromZoom: number }
  private animation = 0
  private zoom = 1
  private targetZoom = 1
  private last = 0
  private lastStats = 0
  private lastPose = new Vector3()
  private lastR = 0
  private drop?: { city: City; at: number; kind: CityBehavior }
  private autoFocus: AutoFocusState = createAutoFocusState()
  private manualFocus = false
  private pendingChinaArrival = false
  private clock = 0
  private flight: Flight
  private legProvider: (() => RouteLeg | null) | null = null
  private unsubscribeRoute: () => void
  private pinching?: number
  speed = 1
  constructor(
    private host: HTMLDivElement,
    public priority: Priority,
    private events: RadarEvents,
    public reduced: boolean,
    public locale: Locale = 'zh',
  ) {
    this.flight = new Flight(priority)
    const provider = () => {
      const frame = this.flight.frame()
      return { from: frame.from, next: frame.next }
    }
    this.legProvider = provider
    setRouteLegProvider(provider)
    this.unsubscribeRoute = subscribeRouteMode(() => this.rebuildRoute())
    this.host.append(this.stars, this.space, this.hud)
    this.hud.className = 'interaction'
    this.camera.position.copy(this.globalPosition()).multiplyScalar(4)
    this.controls = new OrbitControls(this.camera, this.hud)
    this.controls.enablePan = false
    this.controls.enableZoom = false
    this.controls.enableDamping = !this.reduced
    this.controls.dampingFactor = 0.1
    this.controls.rotateSpeed = 0.48
    this.controls.update()
    this.scene = new RadarScene(this.space, this.ratio)
    this.observer = new ResizeObserver(() => this.resize())
    this.resize()
    this.observer.observe(host)
    this.hud.addEventListener('wheel', this.wheel, { passive: false })
    this.hud.addEventListener('pointerdown', this.start)
    this.hud.addEventListener('pointerup', this.end)
    this.hud.addEventListener('pointermove', this.move)
    this.hud.addEventListener('pointerleave', this.leave)
    this.hud.addEventListener('touchmove', this.pinchMove, { passive: false })
    this.hud.addEventListener('touchend', this.pinchEnd)
    this.loop(performance.now())
  }
  private globalPosition() {
    return locationVector(globalOrbitLook(this.priority.city))
  }
  private pinchMove = (e: TouchEvent) => {
    if (e.touches.length !== 2) return
    e.preventDefault()
    const [a, b] = e.touches
    const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
    if (this.pinching) this.zoomBy(distance / this.pinching)
    this.pinching = distance
  }
  private pinchEnd = () => {
    this.pinching = undefined
  }
  private wheel = (e: WheelEvent) => {
    e.preventDefault()
    this.zoomBy(Math.exp(-e.deltaY * 0.0014))
  }
  private hit(e: PointerEvent) {
    const rect = this.hud.getBoundingClientRect()
    return pickBeacon(
      this.markers,
      e.clientX - rect.left,
      e.clientY - rect.top,
      this.w,
      this.h,
      this.r,
      this.camera,
    )
  }
  private start = (e: PointerEvent) => {
    this.down = { x: e.clientX, y: e.clientY }
    this.motion = undefined
  }
  private end = (e: PointerEvent) => {
    if (this.down && Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) < 6)
      this.events.select(this.hit(e))
    this.down = undefined
    this.hud.style.cursor = 'grab'
  }
  private leave = () => {
    this.hover = null
  }
  private move = (e: PointerEvent) => {
    if (this.down && Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 5) {
      this.manualFocus = true
      this.hud.style.cursor = 'grabbing'
      this.hover = null
      if (this.mode !== 0 || this.focus) {
        this.mode = 0
        this.focus = null
        this.events.mode(0)
        this.events.select(null)
      }
    } else {
      this.hover = this.hit(e)
      this.hud.style.cursor = this.hover ? 'pointer' : 'grab'
    }
  }
  zoomBy(factor: number) {
    this.manualFocus = true
    this.motion = undefined
    this.targetZoom = clamp(this.targetZoom * factor, 0.62, 3.5)
  }
  getFeed(capture: boolean) {
    this.recording = capture
    if (capture) this.compose()
    return this.feed
  }
  private compose() {
    if (this.feed.width !== this.stars.width || this.feed.height !== this.stars.height) {
      this.feed.width = this.stars.width
      this.feed.height = this.stars.height
    }
    const ctx = this.feed.getContext('2d', { alpha: false })!
    for (const c of [this.stars, this.space, this.hud]) ctx.drawImage(c, 0, 0)
  }
  setLocale(locale: Locale) {
    this.locale = locale
  }
  setPriority(p: Priority, reroute = true) {
    this.priority = p
    if (reroute) this.flight.reroute(p)
    else this.flight = new Flight(p)
    this.setView(3)
    this.autoFocus = createAutoFocusState()
    this.manualFocus = false
    this.pendingChinaArrival = false
  }
  private rebuildRoute() {
    const frame = this.flight.frame()
    const next = new Flight(this.priority)
    const index = next.route.findIndex((c) => sameCity(c, frame.next))
    if (index >= 0) {
      next.index = (index + next.route.length - 1) % next.route.length
      next.progress = frame.progress
      next.elapsed = this.flight.elapsed
    }
    this.flight = next
    this.autoFocus = createAutoFocusState()
    this.manualFocus = false
    this.pendingChinaArrival = false
  }
  setView(mode: CameraMode, city?: City) {
    this.manualFocus = true
    this.mode = mode
    this.focus = city ?? null
    const dir = city
      ? locationVector(city)
      : mode === 0
        ? this.globalPosition()
        : mode === 1
          ? this.flight.frame().pos.clone().normalize()
          : mode === 2
            ? locationVector(zenithLook(this.priority.city))
            : locationVector(this.priority.city)
    const toZoom = city ? 1.39 : mode === 1 ? 1.76 : mode === 3 ? 1.44 : 1
    this.motion = {
      dir: dir.normalize(),
      start: this.camera.position.clone().normalize(),
      at: performance.now(),
      toZoom,
      fromZoom: this.zoom,
    }
    this.targetZoom = toZoom
  }
  private updateAutoFocus(frame: FlightFrame) {
    const dir = frame.pos.clone().normalize()
    const lat = (Math.asin(clamp(dir.y, -1, 1)) * 180) / Math.PI
    const lng = (Math.atan2(-dir.z, dir.x) * 180) / Math.PI
    const transition = stepAutoFocus(this.autoFocus, {
      inside: isChinaPoint(lat, lng),
      stillInside: isChinaPoint(lat, lng, 1.5),
      arrivedChina: this.pendingChinaArrival,
      mode: this.mode,
      hasFocus: !!this.focus,
      zoom: this.targetZoom,
      manual: this.manualFocus,
    })
    this.autoFocus = transition.state
    this.manualFocus = false
    this.pendingChinaArrival = false
    if (transition.action === 'enter') this.beginAutoFocus()
    else if (transition.action === 'exit') this.endAutoFocus()
  }
  private beginAutoFocus() {
    const dir = this.flight.frame().pos.clone().normalize()
    this.mode = 1
    this.focus = null
    this.motion = {
      dir: dir.normalize(),
      start: this.camera.position.clone().normalize(),
      at: performance.now(),
      toZoom: autoFocusZoom,
      fromZoom: this.zoom,
    }
    this.targetZoom = autoFocusZoom
    this.events.mode(1)
  }
  private endAutoFocus() {
    const prevMode = this.autoFocus.prevMode as CameraMode
    const prevZoom = this.autoFocus.prevZoom
    this.mode = prevMode
    this.focus = null
    const dir =
      prevMode === 0 ? this.globalPosition() : this.flight.frame().pos.clone().normalize()
    this.motion = {
      dir: dir.normalize(),
      start: this.camera.position.clone().normalize(),
      at: performance.now(),
      toZoom: prevZoom,
      fromZoom: this.zoom,
    }
    this.targetZoom = prevZoom
    this.events.mode(prevMode)
  }
  private resize() {
    this.w = Math.max(1, this.host.clientWidth)
    this.h = Math.max(1, this.host.clientHeight)
    this.ratio = Math.min(window.devicePixelRatio, 1.5)
    for (const c of [this.hud, this.stars, this.background]) {
      c.width = Math.round(this.w * this.ratio)
      c.height = Math.round(this.h * this.ratio)
      c.getContext('2d')!.setTransform(this.ratio, 0, 0, this.ratio, 0, 0)
    }
    starfield(this.background.getContext('2d')!, this.w, this.h)
    this.scene.resize(this.w, this.h, this.ratio)
    this.lastR = 0
  }
  private updateCamera(now: number, dt: number, frame: FlightFrame) {
    const m = this.motion
    if (m) {
      const progress = this.reduced ? 1 : clamp((now - m.at) / 1250, 0, 1)
      const k = progress * progress * (3 - 2 * progress)
      if (this.mode === 1) m.dir.copy(frame.pos).normalize()
      this.camera.position.copy(blendDirections(m.start, m.dir, k)).multiplyScalar(4)
      this.zoom = m.fromZoom + (m.toZoom - m.fromZoom) * k
      if (progress === 1) this.motion = undefined
    } else {
      if (this.mode === 1) this.camera.position.copy(frame.pos).setLength(4)
      this.zoom += (this.targetZoom - this.zoom) * (this.reduced ? 1 : 1 - Math.exp(-dt * 13))
    }
    const { w, h, zoom } = this
    const r = (this.r = Math.min(w * (w < 620 ? 0.431 : 0.438), h * (w < 620 ? 0.39 : 0.428)) * zoom)
    if (Math.abs(this.lastR - r) > 0.45 || !this.lastR) {
      const bg = this.stars.getContext('2d')!
      bg.drawImage(this.background, 0, 0, w, h)
      drawOrbit(bg, w / 2, h / 2, r)
      this.lastR = r
    }
    this.controls.update()
    Object.assign(this.camera, {
      left: -w / (2 * r),
      right: w / (2 * r),
      top: h / (2 * r),
      bottom: -h / (2 * r),
    })
    this.camera.updateProjectionMatrix()
    this.camera.updateMatrixWorld()
    const delta = this.lastPose.distanceTo(this.camera.position)
    this.lastPose.copy(this.camera.position)
    return delta > 0.003 || !!m
  }
  private loop = (now: number) => {
    this.animation = requestAnimationFrame(this.loop)
    if (
      this.reduced &&
      this.last &&
      now - this.last < 42 &&
      !this.motion &&
      !this.down &&
      !this.recording
    )
      return
    const dt = this.last ? clamp((now - this.last) / 1000, 0, 0.75) : 0
    this.last = now
    this.clock += dt
    const delivered = this.flight.step(dt * this.speed)
    if (delivered) {
      const kind = cityBehavior(delivered)
      this.drop = { city: delivered, at: this.clock, kind }
      if (kind === 'deliver') this.pendingChinaArrival = true
      this.events.arrived({ city: delivered, seq: this.flight.arrivalSeq, kind })
    }
    const frame = this.flight.frame()
    this.updateAutoFocus(frame)
    if (now - this.lastStats > 100 || !this.lastStats) {
      this.events.telemetry(frame)
      this.lastStats = now
    }
    const moving = this.updateCamera(now, dt, frame)
    const { w, h, r } = this
    const xyz = this.camera.matrixWorld.elements
    const project: Projection = (p) => ({
      x: w / 2 + (p.x * xyz[0] + p.y * xyz[1] + p.z * xyz[2]) * r,
      y: h / 2 - (p.x * xyz[4] + p.y * xyz[5] + p.z * xyz[6]) * r,
      z: p.x * xyz[8] + p.y * xyz[9] + p.z * xyz[10],
    })
    const t = this.reduced ? 0 : this.clock
    const s = pose(frame, project, r, w, this.mode, t)
    this.scene.render(this.camera, w, h, r, t, moving)
    const ctx = this.hud.getContext('2d')!
    ctx.clearRect(0, 0, w, h)
    polarCurtain(ctx, project, t, r / 370)
    drawRoutes(ctx, this.flight.arcs, frame.arc, project, this.priority.city, t, frame.progress)
    if (this.drop) {
      const point = project(locationVector(this.drop.city))
      const age = this.clock - this.drop.at
      if (this.drop.kind === 'collect') drawCollect(ctx, point, age)
      else drawDrop(ctx, point, age)
    }
    if (s.visible) {
      drawContrail(ctx, s, frame, project, t)
      this.scene.drawModel(ctx, s, t)
    }
    this.markers = drawCities(
      ctx,
      this.flight.route,
      {
        ...this.priority,
        city: localizeCity(this.priority.city, this.locale),
      },
      project,
      w,
      h,
      t,
      s,
      this.hover ? localizeCity(this.hover, this.locale) : null,
      this.focus ? localizeCity(this.focus, this.locale) : null,
      this.locale,
    )
    flightBadge(ctx, s, w, this.locale)
    if (this.recording) this.compose()
  }
  dispose() {
    cancelAnimationFrame(this.animation)
    this.unsubscribeRoute()
    if (this.legProvider) {
      clearRouteLegProvider(this.legProvider)
      this.legProvider = null
    }
    this.observer.disconnect()
    this.controls.dispose()
    this.scene.dispose()
    this.host.replaceChildren()
  }
}
