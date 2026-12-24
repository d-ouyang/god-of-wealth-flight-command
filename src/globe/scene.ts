import { Mesh, OrthographicCamera, Scene, WebGLRenderer } from 'three'
import { atmosphere, aurora, earthMesh } from './atmosphereShader'
import { createEarthCanvas } from './earthTextureGen'
import { CanvasEarth } from './canvasFallback'
import { type FlightPose } from './flightBuilder'
import { drawFlightSprite, loadFlightSprite } from './flightSprite'
import { coordinates } from './math'
import { renderKey } from './renderCache'

export class RadarScene {
  private renderer?: WebGLRenderer
  private earth?: ReturnType<typeof earthMesh>
  private lights?: ReturnType<typeof aurora>
  private sprite = loadFlightSprite()
  private fallback?: CanvasEarth
  private ctx?: CanvasRenderingContext2D
  private space = new Scene()
  private lastView = ''
  constructor(
    private canvas: HTMLCanvasElement,
    ratio: number,
  ) {
    const texture = createEarthCanvas()
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    })
    if (gl) {
      this.renderer = new WebGLRenderer({
        canvas,
        context: gl,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      })
      this.renderer.setPixelRatio(ratio)
      this.renderer.setClearColor(0, 0)
      this.earth = earthMesh(texture)
      this.lights = aurora()
      this.space.add(this.earth, atmosphere(), this.lights)
    } else {
      this.ctx = canvas.getContext('2d')!
      this.fallback = new CanvasEarth(texture)
    }
  }
  resize(w: number, h: number, ratio: number) {
    if (this.renderer) {
      this.renderer.setPixelRatio(ratio)
      this.renderer.setSize(w, h, false)
    } else {
      this.canvas.width = Math.round(w * ratio)
      this.canvas.height = Math.round(h * ratio)
      this.ctx!.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    this.lastView = ''
  }
  render(camera: OrthographicCamera, w: number, h: number, r: number, time: number, moving: boolean) {
    const view = coordinates(camera.position)
    // Canvas2D 降级不消费 uTime，保持仅按视角 / 半径 / 移动状态重绘；
    // WebGL 以量化时间推进极光冠，减少动效下 time 恒为 0 时键仍恒定。
    const key = renderKey(view, r, moving, this.renderer ? time : 0)
    if (key === this.lastView) return
    this.lastView = key
    if (this.renderer) {
      this.earth!.material.uniforms.uTime.value = time
      this.lights!.material.uniforms.uTime.value = time
      this.renderer.render(this.space, camera)
    } else this.fallback!.render(this.ctx!, w, h, r, view, moving)
  }
  drawModel(ctx: CanvasRenderingContext2D, s: FlightPose, _time: number) {
    if (!this.sprite.complete || !this.sprite.naturalWidth) return
    drawFlightSprite(ctx, s, this.sprite)
  }
  dispose() {
    this.earth?.material.uniforms.globe.value.dispose()
    this.space.traverse((m) => {
      if (m instanceof Mesh) {
        m.geometry.dispose()
        m.material.dispose()
      }
    })
    this.renderer?.dispose()
  }
}
