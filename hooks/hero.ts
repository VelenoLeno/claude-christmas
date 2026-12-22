import { C } from './colors'
import { rect, snap } from './pixels'
import type { Pixels } from './pixels'

type Arm = 'down' | 'up' | 'out' | 'none'
export type Pose = {
  dy?: number
  eyes?: 'open' | 'wide' | 'happy' | 'shut' | 'ouch'
  left?: Arm
  right?: Arm
  isWalking?: boolean
  hasLegs?: boolean
  hat?: 'santa' | 'beanie' | 'night' | 'none'
  goggles?: boolean
}

const EYE_MARKS: Partial<Record<NonNullable<Pose['eyes']>, string>> = { happy: '^^', shut: '--', ouch: '><' }

export const HERO_WIDTH = 20
export const HERO_HEIGHT = 10

const wear: Record<NonNullable<Pose['hat']>, (p: Pixels, x: number, y: number, s: number) => void> = {
  none: () => undefined,
  santa: (p, x, y, s) => {
    const ball = s % 2 < 1 ? 16 : 18
    rect(p, x + 8, y, 4, 1, C.red)
    rect(p, x + 6, y + 1, ball - 6, 1, C.red)
    rect(p, x + 4, y + 2, 12, 1, C.red)
    rect(p, x + ball, y + 1, 2, 2, C.snow)
    rect(p, x + 3, y + 3, 14, 1, C.snow)
  },
  beanie: (p, x, y) => {
    rect(p, x + 8, y, 4, 1, C.gold)
    rect(p, x + 6, y + 1, 8, 1, C.green)
    rect(p, x + 4, y + 2, 12, 1, C.snow)
    rect(p, x + 4, y + 3, 12, 1, C.green)
  },
  night: (p, x, y, s) => {
    const ball = s % 4 < 2 ? 16 : 18
    rect(p, x + 6, y, 7, 1, C.blue)
    rect(p, x + 6, y + 1, ball - 6, 1, C.blue)
    rect(p, x + ball, y + 1, 2, 1, C.gold)
    rect(p, x + 4, y + 2, 12, 1, C.blue)
    rect(p, x + 4, y + 3, 12, 1, C.ice)
  },
}

/** The little guy, on the logo's own pixels. `x` is his left hand's side, `base` the row he stands on. */
export const hero = (p: Pixels, x: number, base: number, s: number, pose: Pose = {}): void => {
  const { dy = 0, left = 'down', right = 'down', hat = 'santa', isWalking = false, hasLegs = true } = pose
  const eyes = pose.eyes ?? (s % 3.7 < 0.15 ? 'shut' : 'open')
  const mark = pose.goggles === true ? undefined : EYE_MARKS[eyes]
  const X = snap(x)
  const Y = Math.round(base - HERO_HEIGHT + dy)

  rect(p, X + 4, Y + 4, 12, 4, C.clay)
  const arm = (side: Arm, isLeft: boolean) => {
    const span = (y: number, from: number, to: number) => rect(p, isLeft ? X + 3 - to : X + 16 + from, Y + y, to - from + 1, 1, C.clay)
    if (side === 'down') span(6, 0, 1)
    if (side === 'out') span(6, 0, 3)
    if (side === 'up') {
      span(5, 0, 3)
      span(4, 2, 3)
      span(3, 2, 3)
    }
  }
  arm(left, true)
  arm(right, false)
  if (hasLegs) {
    const isOdd = Math.floor(s * 6) % 2 === 0
    const legs = !isWalking ? [5, 7, 12, 14] : isOdd ? [4, 7, 11, 14] : [5, 8, 12, 15]
    for (const leg of legs) {
      rect(p, X + leg, Y + 8, 1, 2, C.clay)
    }
  }

  if (pose.goggles === true) {
    rect(p, X + 4, Y + 4, 12, 2, C.slate)
    rect(p, X + 5, Y + 5, 4, 1, C.ice)
    rect(p, X + 11, Y + 5, 4, 1, C.ice)
  } else if (mark !== undefined) {
    ;[3, 6].forEach((cell, i) => p.marks.push({ x: X / 2 + cell, y: Math.floor((Y + 4) / 2), ch: mark[i] ?? '-', fg: C.ink, on: C.clay }))
  } else {
    for (const at of [6, 13]) {
      rect(p, X + at, Y + 5, 1, eyes === 'wide' ? 2 : 1, C.ink)
    }
  }
  wear[hat](p, X, Y, s)
}
