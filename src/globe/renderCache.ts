/** 静止镜头下 WebGL 极光冠的量化刷新频率（约 12fps）。 */
export const AURORA_TICK_HZ = 12

export function renderKey(
  view: { lat: number; lng: number },
  r: number,
  moving: boolean,
  time: number,
): string {
  return [
    view.lat.toFixed(2),
    view.lng.toFixed(2),
    r.toFixed(1),
    moving,
    Math.floor(time * AURORA_TICK_HZ),
  ].join()
}
