import * as THREE from 'three'
import { locationVector, TAU } from './math'
import { auroraPalette, rgbTriplet } from './visualPalette'

const vertex = `
  varying vec2 vUv;
  varying vec3 viewNormal;
  void main() {
    vUv = uv;
    viewNormal = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }`
const fragment = `
  uniform sampler2D globe;
  varying vec2 vUv;
  varying vec3 viewNormal;
  uniform float uTime;
  void main(){
    vec3 n = normalize(viewNormal);
    float front = clamp(n.z,0.,1.);
    float fresnel = 1.-front;
    vec3 base = texture2D(globe,vUv).rgb;
    float north = smoothstep(.73,.99,vUv.y);
    float light = .91 + .12*dot(n,normalize(vec3(-.58,.78,1.)));
    vec3 color = base * light;
    color += vec3(.005,.046,.098) * pow(fresnel,1.4);
    color += vec3(.04,.31,.66) * pow(fresnel,4.);
    color += vec3(.32,.63,.92) * pow(fresnel,13.);
    color += north * (.5+.5*sin(uTime*.55+vUv.x*45.)) * vec3(.004,.017,.021);
    gl_FragColor = vec4(color,1.);
  }`
export function earthMesh(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.anisotropy = 4
  const material = new THREE.ShaderMaterial({
    uniforms: { globe: { value: texture }, uTime: { value: 0 } },
    vertexShader: vertex,
    fragmentShader: fragment,
  })
  return new THREE.Mesh(new THREE.SphereGeometry(1, 128, 80), material)
}
export function atmosphere() {
  return new THREE.Mesh(
    new THREE.SphereGeometry(1.115, 128, 80),
    new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: `
      varying vec3 viewNormal;
      void main(){
        float radius=length(normalize(viewNormal).xy)*1.115;
        float dist=max(0.,radius-1.);
        float density=(.5*exp(-dist*200.)+.18*exp(-dist*49.)+.05*exp(-dist*12.))*(1.-smoothstep(.073,.114,dist));
        gl_FragColor=vec4(vec3(.22,.56,1.),density);
      }`,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  )
}
export function aurora() {
  const vertices: number[] = [],
    uvs: number[] = [],
    idx: number[] = []
  const n = 360
  for (let i = 0; i <= n; i++) {
    const lon = (i * 360) / n,
      angle = (i / n) * TAU
    const lat = 71.5 + Math.sin(angle * 3) * 2.7 + Math.sin(angle * 6) * 1.4
    const dir = locationVector({ lat, lng: lon })
    for (let j = 0; j <= 1; j++) {
      const p = dir.clone().multiplyScalar(1.002 + 0.129 * j)
      vertices.push(p.x, p.y, p.z)
      uvs.push(i / n, j)
    }
    const k = i * 2
    if (i < n) idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(idx)
  const glsl = (hex: string) => {
    const [r, g, b] = rgbTriplet(hex)
    return `vec3(${r},${g},${b})`
  }
  const crimson = glsl(auroraPalette.crimson)
  const ochre = glsl(auroraPalette.ochre)
  const gold = glsl(auroraPalette.gold)
  const night = glsl(auroraPalette.night)
  return new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 } },
      vertexShader: vertex,
      fragmentShader: `
    varying vec2 vUv;
    uniform float uTime;
    void main(){
      float x = vUv.x*6.2831853;
      float t = uTime*.28;
      float band = .42+.29*sin(7.*x+t)+.19*sin(17.*x-t)+.16*cos(28.*x+t);
      float strands = .76+.13*cos(84.*x+t)+.07*sin(135.*x-2.*t)+.04*cos(323.*x+t);
      float alpha = smoothstep(0.,.3,vUv.y)*pow(max(0.,1.-vUv.y),2.3)*band*strands;
      vec3 col = mix(${crimson},${ochre},smoothstep(0.,.55,vUv.y));
      col = mix(col,${gold},smoothstep(.45,1.,vUv.y));
      col += ${night} * pow(max(0.,1.-vUv.y),3.) * .12;
      gl_FragColor = vec4(col,alpha*1.35);
    }`,
    }),
  )
}
