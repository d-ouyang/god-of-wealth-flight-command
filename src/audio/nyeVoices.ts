export type NyeVoice = {
  kind: 'tone' | 'noise'
  start: number
  length: number
  volume: number
  hz?: number
  endHz?: number
  type?: OscillatorType
  filterHz?: number
}

const tone = (
  hz: number,
  start: number,
  length: number,
  volume: number,
  endHz?: number,
  type: OscillatorType = 'triangle',
): NyeVoice => ({ kind: 'tone', hz, start, length, volume, endHz, type })

const crackle = (start: number, length: number, volume: number, filterHz: number): NyeVoice => ({
  kind: 'noise',
  start,
  length,
  volume,
  filterHz,
})

const firecrackers = (starts: number[], baseVolume = 0.16): NyeVoice[] =>
  starts.flatMap((start, i) => [
    crackle(start, 0.045 + (i % 3) * 0.012, baseVolume * (0.75 + (i % 3) * 0.12), 2200 + (i % 4) * 500),
    tone(130 + (i % 3) * 18, start, 0.09, baseVolume * 0.42, 64, 'sine'),
  ])

export const nyeCues = {
  ping: (): NyeVoice[] => [
    tone(392, 0, 0.34, 0.09, 368, 'triangle'),
    tone(588, 0, 0.22, 0.025, 550, 'sine'),
    crackle(0, 0.04, 0.035, 2800),
  ],
  chime: (): NyeVoice[] => [
    tone(96, 0, 0.22, 0.18, 62, 'sine'),
    tone(330, 0.06, 0.55, 0.12, 305, 'triangle'),
    tone(495, 0.06, 0.36, 0.034, 455, 'sine'),
    crackle(0.06, 0.05, 0.04, 2600),
  ],
  fanfare: (): NyeVoice[] => [
    ...[0, 0.1, 0.2, 0.31, 0.44].map((start, i) =>
      tone(96 + i * 5, start, 0.2, 0.16 + i * 0.015, 58 + i * 2, 'sine'),
    ),
    tone(262, 0.52, 1.15, 0.17, 246, 'triangle'),
    tone(392, 0.52, 0.92, 0.085, 366, 'sine'),
    tone(523, 0.58, 0.75, 0.045, 490, 'sine'),
    ...firecrackers([0.58, 0.71, 0.84, 0.99, 1.14, 1.3], 0.15),
  ],
  bells: (): NyeVoice[] => [
    ...firecrackers([0, 0.07, 0.15, 0.24, 0.33, 0.44, 0.56, 0.68], 0.14),
    tone(440, 0.12, 0.62, 0.095, 410, 'triangle'),
    tone(660, 0.12, 0.42, 0.03, 615, 'sine'),
    tone(88, 0.33, 0.24, 0.12, 58, 'sine'),
  ],
  collect: (): NyeVoice[] => [
    tone(1320, 0, 0.16, 0.11, 1760, 'triangle'),
    tone(1760, 0.07, 0.15, 0.07, 2090, 'sine'),
    tone(1180, 0.14, 0.13, 0.05, 1480, 'triangle'),
    tone(240, 0.01, 0.12, 0.06, 190, 'sine'),
    crackle(0, 0.03, 0.025, 4200),
  ],
}
