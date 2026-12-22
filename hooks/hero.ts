import { C } from './colors'
import { rect, snap } from './pixels'
import type { Pixels } from './pixels'

type Arm = 'down' | 'up'
export type Pose = { eyes?: 'open' | 'happy' | 'shut'; left?: Arm; right?: Arm }

const EYE_MARKS = { happy: '^^', shut: '--' } as const
const HERO_HEIGHT = 10
/** How far the hat stands above his ten rows. */
const HAT_RISE = 2

/** A tall red cone whose tip folds over to the right, with a pompom hanging from it and a thick fur brim. */
const santaHat = (p: Pixels, x: number, y: number, s: number): void => {
  const ball = s % 2 < 1 ? 16 : 18
  rect(p, x + 8, y, 6, 1, C.red)
  rect(p, x + 6, y + 1, ball - 5, 1, C.red)
  rect(p, x + 4, y + 2, ball - 4, 2, C.red)
  rect(p, x + 14, y + 2, ball - 14, 2, C.deepRed)
  rect(p, x + ball, y + 2, 4, 1, C.snow)
  rect(p, x + ball, y + 3, 4, 1, C.shade)
  rect(p, x + 2, y + 4, 16, 1, C.snow)
  rect(p, x + 2, y + 5, 16, 1, C.shade)
}

/** The little guy of the postcard, on the logo's own pixels. `x` is his left hand's side, `base` the row he stands on. */
export const hero = (p: Pixels, x: number, base: number, s: number, { eyes = 'open', left = 'down', right = 'down' }: Pose = {}): void => {
  const X = snap(x)
  const Y = base - HERO_HEIGHT

  rect(p, X + 4, Y + 4, 12, 4, C.clay)
  const arm = (side: Arm, isLeft: boolean) => {
    const span = (y: number, from: number, to: number) => rect(p, isLeft ? X + 3 - to : X + 16 + from, Y + y, to - from + 1, 1, C.clay)
    if (side === 'down') {
      span(6, 0, 1)
    } else {
      span(5, 0, 3)
      span(4, 2, 3)
      span(3, 2, 3)
    }
  }
  arm(left, true)
  arm(right, false)
  for (const leg of [5, 7, 12, 14]) {
    rect(p, X + leg, Y + 8, 1, 2, C.clay)
  }
  if (eyes === 'open') {
    rect(p, X + 6, Y + 5, 1, 1, C.ink)
    rect(p, X + 13, Y + 5, 1, 1, C.ink)
  } else {
    [3, 6].forEach((cell, i) => p.marks.push({ x: X / 2 + cell, y: Math.floor((Y + 4) / 2), ch: EYE_MARKS[eyes][i] ?? '-', fg: C.ink, on: C.clay }))
  }
  santaHat(p, X, Y - HAT_RISE, s)
}
