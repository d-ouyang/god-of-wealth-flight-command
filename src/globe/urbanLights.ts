// The source points combine Natural Earth's populated places with centroids of
// urban areas. Coordinates are quantized to the texture, with 5-bit importance.
export function urbanLights(places: number[], random: () => number) {
  const lights = new Uint16Array(4096 * 2048)
  function star(x: number, y: number, power: number) {
    const i = (y | 0) * 4096 + (x | 0)
    const side = power * 0.22
    lights[i] += power
    lights[i - 1] += side
    lights[i + 1] += side
    lights[i + 4096] += side
    lights[i - 4096] += side
  }

  // Paint nearby townships and arterial roads. The longitude-sorted list
  // limits each local neighbour search to one narrow slice of the map.
  for (let i = 0; i < places.length; i += 3) {
    const x = places[i],
      y = places[i + 1],
      weight = places[i + 2]
    const high = weight / 31
    const lonScale = Math.min(2.65, 1 / Math.sin((y / 2048) * Math.PI))
    const brightness = (0.76 + 0.6 * random()) * (1 + high * 0.7)
    star(x, y, (110 + high * 365) * brightness)
    const count = 1 + high * high * 34
    const spread = 1.4 + high * 5
    for (let p = 0; p < count; p++) {
      const angle = random() * Math.PI * 2
      const r = random() ** 1.8 * spread + 0.5
      star(
        x + Math.cos(angle) * r * lonScale,
        y + Math.sin(angle) * r,
        (10 + 152 * random() ** 3) * brightness,
      )
    }
    const radius = Math.round(2.6 + 9 * high)
    const xr = Math.round(radius * lonScale)
    for (let j = -radius; j <= radius; j++) {
      const dy = (j * j) / (radius * radius)
      for (let k = -xr; k <= xr; k++) {
        const r2 = dy + (k * k) / (xr * xr)
        if (r2 >= 1) continue
        lights[(y + j) * 4096 + x + k] += (high * 23 + 3) * (1 - r2) ** 3
      }
    }

    let best = 8 + 18 * high,
      next = -1
    for (let j = i + 3; j < places.length; j += 3) {
      const dx = (places[j] - x) / lonScale
      if (dx > best) break
      const dy = places[j + 1] - y
      if (Math.abs(dy) > best) continue
      const d = Math.sqrt(dx * dx + dy * dy)
      if (d < 3 || d >= best) continue
      best = d
      next = j
    }
    if (next < 0) continue
    const dx = places[next] - x,
      dy = places[next + 1] - y
    const arc = (random() - 0.5) * 0.28
    const length = Math.sqrt(dx * dx + dy * dy)
    for (let u = 1; u < length; u++) {
      const t = u / length,
        curve = 4 * arc * t * (1 - t)
      const lx = x + dx * t + dy * curve + random() * 1.6 - 0.8
      const ly = y + dy * t - dx * curve + random() * 1.6 - 0.8
      star(lx, ly, (4 + random() ** 5 * 108) * brightness)
    }
  }
  return lights
}
