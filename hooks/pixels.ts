import { createCanvas, put } from './canvas'
import type { Canvas } from './canvas'
import { C } from './colors'

// Four pixels to a character cell, as in the welcome logo. A cell shows two colors at most.
const BLOCKS = [' ', '▘', '▝', '▀', '▖', '▌', '▞', '▛', '▗', '▚', '▐', '▜', '▄', '▙', '▟', '█']

/** A thin character, such as a smiling eye, shown while the cell under it still has the color `on`. */
type Mark = { x: number; y: number; ch: string; fg: string; on: string }
export type Pixels = { readonly width: number; readonly height: number; readonly at: (string | undefined)[]; readonly marks: Mark[] }

export const createPixels = (width: number, height: number): Pixels => ({
  width, height, at: new Array<string | undefined>(width * height).fill(undefined), marks: [],
})

export const dot = (p: Pixels, x: number, y: number, color: string): void => {
  const px = Math.round(x)
  const py = Math.round(y)
  if (px >= 0 && py >= 0 && px < p.width && py < p.height) {
    p.at[py * p.width + px] = color
  }
}

export const rect = (p: Pixels, x: number, y: number, width: number, height: number, color: string): void => {
  for (let dy = 0; dy < height; dy += 1) {
    for (let dx = 0; dx < width; dx += 1) {
      dot(p, Math.round(x) + dx, Math.round(y) + dy, color)
    }
  }
}

/** A filled oval, shaded along its right side when `shade` is given. */
export const disc = (p: Pixels, cx: number, cy: number, rx: number, ry: number, color: string, shade?: string): void => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
      const nx = (x + 0.5 - cx) / rx
      const ny = (y + 0.5 - cy) / ry
      if (nx * nx + ny * ny <= 1) {
        dot(p, x, y, shade !== undefined && nx > 0.5 ? shade : color)
      }
    }
  }
}

export const line = (p: Pixels, x0: number, y0: number, x1: number, y1: number, color: string): void => {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
  for (let i = 0; i <= steps; i += 1) {
    dot(p, x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, color)
  }
}

const INKS: Record<string, string> = {
  c: C.clay, k: C.ink, r: C.red, R: C.deepRed, g: C.green, G: C.pine, y: C.gold, Y: C.glow, o: C.orange, b: C.blue, i: C.ice,
  v: C.violet, p: C.pink, n: C.brown, N: C.bark, s: C.slate, m: C.mist, w: C.snow, W: C.shade,
}

/** The nearest whole cell: pictures of several colors stay crisp only there. */
export const snap = (x: number): number => Math.round(x / 2) * 2

/** Draws a picture written as rows of ink letters; `.` is see-through. */
export const sprite = (p: Pixels, x: number, y: number, rows: readonly string[], inks: Record<string, string> = {}): void =>
  rows.forEach((row, dy) =>
    [...row].forEach((ink, dx) => {
      const color = inks[ink] ?? INKS[ink]
      if (color !== undefined) {
        dot(p, Math.round(x) + dx, Math.round(y) + dy, color)
      }
    }),
  )

/** Lays one picture over another, keeping only the pixels `isKept` accepts. */
export const overlay = (to: Pixels, from: Pixels, isKept: (i: number) => boolean): void => {
  from.at.forEach((color, i) => {
    if (color !== undefined && isKept(i)) {
      to.at[i] = color
    }
  })
  to.marks.push(...from.marks)
}

export const toCanvas = (p: Pixels): Canvas => {
  const c = createCanvas(p.width / 2, p.height / 2)
  const quad: (string | undefined)[] = [undefined, undefined, undefined, undefined]
  for (let y = 0; y < c.height; y += 1) {
    const row = c.cells[y] ?? []
    for (let x = 0; x < c.width; x += 1) {
      const i = y * 2 * p.width + x * 2
      quad[0] = p.at[i]
      quad[1] = p.at[i + 1]
      quad[2] = p.at[i + p.width]
      quad[3] = p.at[i + p.width + 1]

      // The commonest color fills the cell; the next one is drawn on it, or the gaps are left open.
      let fill: string | undefined
      let detail: string | undefined
      let most = 0
      let next = 0
      let isOpen = false
      for (let n = 0; n < 4; n += 1) {
        const color = quad[n]
        if (color === undefined) {
          isOpen = true
          continue
        }
        if (color === fill || color === detail) {
          continue
        }
        let count = 0
        for (let k = n; k < 4; k += 1) {
          count += quad[k] === color ? 1 : 0
        }
        if (count > most) {
          detail = fill
          next = most
          fill = color
          most = count
        } else if (count > next) {
          detail = color
          next = count
        }
      }
      if (fill === undefined) {
        continue
      }
      if (!isOpen && detail === undefined) {
        row[x] = { ch: ' ', bg: fill }
        continue
      }
      let bits = 0
      for (let n = 0; n < 4; n += 1) {
        bits += (isOpen ? quad[n] !== undefined : quad[n] === detail) ? 2 ** n : 0
      }
      const ch = BLOCKS[bits] ?? ' '
      row[x] = isOpen ? { ch, fg: fill } : { ch, fg: detail, bg: fill }
    }
  }
  for (const { x, y, ch, fg, on } of p.marks) {
    if (c.cells[y]?.[x]?.bg === on) {
      put(c, x, y, ch, { fg, bold: true })
    }
  }
  return c
}
