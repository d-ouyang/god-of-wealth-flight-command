import { Mesh, OrthographicCamera, Scene, WebGLRenderer } from 'three'
import { atmosphere, aurora, earthMesh } from './atmosphereShader'
import { createEarthCanvas } from './earthTextureGen'
import { CanvasEarth } from './canvasFallback'
import { buildSleigh, drawFlatSleigh, type SleighPose } from './sleighBuilder'
import { coordinates } from './math'

export class RadarScene {
  private renderer?: WebGLRenderer
  private modelRenderer?: WebGLRenderer
  private earth?: ReturnType<typeof earthMesh>
  private lights?: ReturnType<typeof aurora>
  private sleigh?: ReturnType<typeof buildSleigh>
  private fallback?: CanvasEarth
  private ctx?: CanvasRenderingContext2D
  private space = new Scene()
  private modelScene = new Scene()
  private modelCamera = new OrthographicCamera(-57, 57, 29, -29, 1, 1000)
  private lastView = ''
  private lastBank = -10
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
      // Keep the vehicle camera independent. Updating the bank of a miniature
      // model doesn't require redrawing the 4K Earth beneath it.
      const model = document.createElement('canvas')
      const context = model.getContext('webgl2', {
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      })
      if (context) {
        this.modelRenderer = new WebGLRenderer({
          canvas: model,
          context,
          alpha: true,
          antialias: true,
          preserveDrawingBuffer: true,
        })
        this.modelRenderer.setPixelRatio(ratio)
        this.modelRenderer.setSize(342, 174, false)
        this.modelRenderer.setClearColor(0, 0)
        this.sleigh = buildSleigh()
        this.modelScene.add(this.sleigh)
        this.modelCamera.position.z = 400
      }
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
    const key = [view.lat.toFixed(2), view.lng.toFixed(2), r.toFixed(1), moving].join()
    if (key === this.lastView) return
    this.lastView = key
    if (this.renderer) {
      this.earth!.material.uniforms.uTime.value = time
      this.lights!.material.uniforms.uTime.value = time
      this.renderer.render(this.space, camera)
    } else this.fallback!.render(this.ctx!, w, h, r, view, moving)
  }
  drawModel(ctx: CanvasRenderingContext2D, s: SleighPose, time: number) {
    if (!this.modelRenderer || !this.sleigh) {
      drawFlatSleigh(ctx, s)
      return
    }
    if (Math.abs(time - this.lastBank) > 0.055) {
      this.lastBank = time
      this.sleigh.rotation.set(
        0.12 + 0.08 * Math.cos(time * 1.63),
        0.14 * Math.sin(time * 1.3),
        0,
        'ZXY',
      )
      this.modelRenderer.render(this.modelScene, this.modelCamera)
    }
    ctx.save()
    ctx.translate(s.x, s.y)
    ctx.rotate(s.angle)
    ctx.scale(s.scale * s.dir, s.scale)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(this.modelRenderer.domElement, -57, -29, 114, 58)
    ctx.restore()
  }
  dispose() {
    this.earth?.material.uniforms.globe.value.dispose()
    for (const scene of [this.space, this.modelScene])
      scene.traverse((m) => {
        if (m instanceof Mesh) {
          m.geometry.dispose()
          m.material.dispose()
        }
      })
    this.renderer?.dispose()
    this.modelRenderer?.dispose()
  }
}
