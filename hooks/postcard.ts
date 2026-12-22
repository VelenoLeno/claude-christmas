import { noise, put } from './canvas'
import type { Canvas } from './canvas'
import { C } from './colors'
import { hero } from './hero'
import { createPixels, rect, toCanvas } from './pixels'
import type { Pixels } from './pixels'

export const CARD_WIDTH = 29
export const CARD_HEIGHT = 7
const GROUND = 12
// Two tiers of branches, top to bottom, centred on the middle of a cell so the star sits straight.
const TIERS = [2, 6, 10, 14, 10, 14, 18, 22] as const
const TREE_AT = 13
/** Column, row, color and glyph of each ornament, on cells the tree fills. */
const ORNAMENTS = [
  [6, 1, C.ice, '•'], [5, 2, C.glow, '●'], [7, 2, C.bauble, '●'], [6, 3, C.pink, '●'], [8, 3, C.ice, '•'],
  [3, 4, C.bauble, '●'], [5, 4, C.ice, '●'], [7, 4, C.glow, '●'], [9, 4, C.pink, '●'],
] as const
const FLAKES = 8
const FLAKE_ROWS = 5

/** Lit from the left: a light, a middle and a dark green, changing only between cells. */
const tree = (p: Pixels): void => {
  rect(p, TREE_AT - 2, GROUND - 2, 4, 2, C.brown)
  TIERS.forEach((width, i) => {
    const half = width / 2
    rect(p, TREE_AT - half, 2 + i, width, 1, C.green)
    rect(p, TREE_AT - half, 2 + i, Math.max(0, half - 5), 1, C.leaf)
    rect(p, TREE_AT + 3, 2 + i, Math.max(0, half - 3), 1, C.pine)
  })
}

const star = (p: Pixels, isBright: boolean): void => {
  const color = isBright ? C.glow : C.gold
  rect(p, TREE_AT - 1, 0, 2, 2, color)
  rect(p, TREE_AT - 2, 1, 4, 1, color)
}

/** A box with a lighter lid and a ribbon down its middle. */
const present = (p: Pixels, x: number, width: number, height: number, [lid, paper, ribbon]: readonly [string, string, string]): void => {
  const y = GROUND - height
  rect(p, x, y, width, height, paper)
  rect(p, x, y, width, 1, lid)
  rect(p, x + width / 2 - 1, y, 2, height, ribbon)
}

/** Two loops and a knot, 6 wide. */
const bow = (p: Pixels, x: number, y: number, color: string): void => {
  rect(p, x, y, 2, 1, color)
  rect(p, x + 4, y, 2, 1, color)
  rect(p, x + 1, y + 1, 4, 1, color)
}

/** A fir, three presents and the little guy waving. */
export const drawPostcard = (s: number): Canvas => {
  const p = createPixels(CARD_WIDTH * 2, CARD_HEIGHT * 2)
  rect(p, 0, GROUND, p.width, 1, C.shade)
  tree(p)
  star(p, s % 1.6 < 1.1)
  present(p, 4, 6, 2, [C.lilac, C.violet, C.glow])
  present(p, 16, 6, 2, [C.ice, C.blue, C.snow])
  present(p, 26, 10, 4, [C.bauble, C.red, C.glow])
  bow(p, 28, GROUND - 6, C.glow)
  const isWaving = s % 9 > 6
  hero(p, 36, GROUND, s, { eyes: isWaving ? 'happy' : s % 3.7 < 0.2 ? 'shut' : 'open', right: isWaving && s % 0.8 < 0.4 ? 'up' : 'down' })

  const c = toCanvas(p)
  ORNAMENTS.forEach(([x, y, color, ch], i) => {
    const isLit = (s * 0.5 + i * 0.38) % 1 < 0.75
    put(c, x, y, ch, { fg: isLit ? color : C.unlit })
  })

  for (let i = 0; i < FLAKES; i += 1) {
    const x = Math.round(noise(i + 60) * (CARD_WIDTH - 1) + Math.sin(s / 2 + i) * 0.8)
    const y = Math.floor((s * (0.5 + noise(i) * 0.4) + noise(i + 12) * FLAKE_ROWS) % FLAKE_ROWS)
    const cell = c.cells[y]?.[x]
    if (cell?.ch === ' ' && cell.bg === undefined) {
      put(c, x, y, i % 3 === 0 ? '*' : '.', { fg: C.flake })
    }
  }
  return c
}
