import type { ClientModule } from 'claude-code'

import { createCanvas, noise, put } from './canvas'
import type { Canvas } from './canvas'
import { draw } from './draw'

const TICK_MS = 400
const CELLS_PER_FLAKE = 58
const MAX_FLAKES = 140

export const drawSnowfall = (columns: number, rows: number, t: number): Canvas => {
  const c = createCanvas(columns, rows)
  const count = Math.min(MAX_FLAKES, Math.round((columns * rows) / CELLS_PER_FLAKE))
  for (let i = 0; i < count; i += 1) {
    const isNear = i % 4 === 0
    const y = (Math.floor(t / (isNear ? 1 : 2 + (i % 2))) + Math.floor(noise(i + 5) * rows)) % rows
    const x = Math.floor(noise(i + 200) * columns + Math.sin(t / 7 + i) * 1.5)
    put(c, x, y, isNear ? '*' : i % 3 === 0 ? "'" : '.', { fg: isNear ? 'inactive' : 'subtle' })
  }
  return c
}

const Snowfall: ClientModule<{ columns: number; rows: number }, number> = ({ columns, rows }, surface) => {
  if (surface.state === undefined) {
    surface.setState(0)
    surface.every(TICK_MS, () => {
      if (!surface.isMotionReduced) {
        surface.setState((surface.state ?? 0) + 1)
      }
    })
  }
  return draw(surface.elements, drawSnowfall(columns, rows, surface.state ?? 0))
}

export default Snowfall
