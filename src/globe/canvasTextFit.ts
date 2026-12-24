export type StageLabelOptions = {
  base: number
  min: number
  padding: number
  margin?: number
}

export type StageLabelLayout = {
  text: string
  fontSize: number
  width: number
}

const chars = (value: string) => Array.from(value)

export function fitStageLabel(
  label: string,
  stageWidth: number,
  measure: (text: string) => number,
  options: StageLabelOptions,
): StageLabelLayout {
  const margin = options.margin ?? 8
  const available = Math.max(24, stageWidth - margin * 2 - options.padding)
  let fontSize = options.base
  const scaled = (text: string) => measure(text) * (fontSize / options.base)

  while (fontSize > options.min && scaled(label) > available) {
    fontSize = Math.max(options.min, fontSize - 0.5)
  }

  let text = label
  if (scaled(text) > available) {
    const pieces = chars(label)
    while (pieces.length > 1 && scaled(pieces.join('') + '…') > available) pieces.pop()
    text = pieces.join('') + '…'
  }

  return {
    text,
    fontSize,
    width: Math.min(stageWidth - margin * 2, Math.ceil(scaled(text)) + options.padding),
  }
}

export function wrapCertificateText(
  value: string,
  maxWidth: number,
  maxLines: number,
  measure: (text: string) => number,
): string[] {
  const clean = value.replace(/\s+/g, ' ').trim()
  if (!clean) return ['']
  const lines: string[] = []
  let current = ''
  for (const char of chars(clean)) {
    if (!current || measure(current + char) <= maxWidth) current += char
    else {
      lines.push(current)
      current = char
    }
  }
  if (current) lines.push(current)
  if (lines.length <= maxLines) return lines

  const kept = lines.slice(0, maxLines)
  let last = kept[maxLines - 1]
  const parts = chars(last)
  while (parts.length > 1 && measure(parts.join('') + '…') > maxWidth) parts.pop()
  kept[maxLines - 1] = parts.join('') + '…'
  return kept
}
