import { createCanvas, put } from './canvas'
import type { Canvas } from './canvas'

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

/** The nearest whole cell: pictures of several colors stay crisp only there. */
export const snap = (x: number): number => Math.round(x / 2) * 2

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
