export const auroraPalette = {
  gold: '#FBBF24',
  lightGold: '#F5C451',
  ochre: '#C8922A',
  crimson: '#8C2F39',
  night: '#4C6FFF',
} as const

export function rgbTriplet(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.replace('#', ''), 16)
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
}
