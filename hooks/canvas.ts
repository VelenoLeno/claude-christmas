// A small character canvas: scenes paint cells, the renderer merges them into runs.
export type Style = { fg?: string; bg?: string; bold?: boolean }
export type Run = Style & { text: string }
type Cell = Style & { ch: string }

export type Canvas = {
  readonly width: number
  readonly height: number
  readonly cells: Cell[][]
}

export const createCanvas = (width: number, height: number): Canvas => ({
  width,
  height,
  cells: Array.from({ length: height }, () => Array.from({ length: width }, () => ({ ch: ' ' }))),
})

/** Paints text. A space with no background is see-through; a glyph keeps the fill beneath it. */
export const put = (c: Canvas, x: number, y: number, text: string, style: Style = {}): void => {
  const row = c.cells[Math.round(y)]
  if (row === undefined) {
    return
  }
  let at = Math.round(x) - 1
  for (const ch of text) {
    at += 1
    const cell = row[at]
    if (cell === undefined || (ch === ' ' && style.bg === undefined)) {
      continue
    }
    row[at] = { ch, fg: style.fg, bg: style.bg ?? cell.bg, bold: style.bold }
  }
}

export const toRows = (c: Canvas): Run[][] =>
  c.cells.map(row => {
    const runs: Run[] = []
    for (const { ch, fg, bg, bold } of row) {
      const last = runs[runs.length - 1]
      const isSame =
        last !== undefined && last.bg === bg && (ch === ' ' || (last.fg === fg && last.bold === bold))
      if (last !== undefined && isSame) {
        last.text += ch
      } else {
        runs.push({ text: ch, fg, bg, bold })
      }
    }
    return runs
  })

/** A steady pseudo-random number for a seed, 0 to 1. */
export const noise = (seed: number): number => {
  const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return n - Math.floor(n)
}
