import { Vector3 } from 'three'
export type Geo = { lat: number; lng: number }
export const DEG = Math.PI / 180
export const TAU = 2 * Math.PI
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
export function locationVector({ lat, lng }: Geo) {
  const c = Math.cos(lat * DEG)
  return new Vector3(c * Math.cos(lng * DEG), Math.sin(lat * DEG), -c * Math.sin(lng * DEG))
}
export function coordinates(v: Vector3) {
  return { lat: Math.asin(clamp(v.y / v.length(), -1, 1)) / DEG, lng: Math.atan2(-v.z, v.x) / DEG }
}
export function blendDirections(a: Vector3, b: Vector3, t: number) {
  const axis = new Vector3().crossVectors(a, b)
  if (axis.lengthSq() < 1e-10) axis.set(0, 1, 0)
  return a
    .clone()
    .applyAxisAngle(axis.normalize(), a.angleTo(b) * t)
    .normalize()
}
export type Point = { x: number; y: number; z: number }
export type Projection = (p: Vector3) => Point
export const makeRandom = (seed: number) => () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
