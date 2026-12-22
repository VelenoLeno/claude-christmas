import { createCanvas, noise, put } from './canvas'
import type { Canvas } from './canvas'

/** Seconds each light show runs before the next fades in. */
export const SHOW = 12

const FADE = 1
const BULB_COLUMNS = 5

type Rgb = readonly [number, number, number]
// Red, gold, green, blue, magenta, orange: neighbours always differ clearly.
const HUES: readonly Rgb[] = [[255, 45, 45], [255, 200, 40], [40, 215, 95], [50, 145, 255], [240, 70, 200], [255, 130, 25]]
const OFF: Rgb = [70, 66, 78]
const WHITE: Rgb = [255, 250, 230]
const WIRE: Rgb = [24, 116, 70]

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const hex = (color: Rgb): string => `#${color.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`
const mod = (a: number, n: number): number => ((a % n) + n) % n
/** 0 to 1 and back, once per turn. */
const swell = (turns: number): number => 0.5 - Math.cos(turns * Math.PI * 2) / 2

const hue = (i: number): Rgb => HUES[mod(i, HUES.length)] ?? WHITE
/** A bulb of color `at`, from nearly off at 0 to full at 1. */
const shine = (at: Rgb, level: number): Rgb => mix(OFF, at, 0.2 + 0.8 * level)

/** The color of bulb `i` of `count`, `s` seconds in. */
type Show = (i: number, s: number, count: number) => Rgb
const SHOWS: readonly Show[] = [
  // Sparkle: every bulb twinkles at its own pace, and now and then one flashes white.
  (i, s) => {
    const beat = s * 0.9 + noise(i + 77)
    const flash = noise(i * 13 + Math.floor(beat) * 7) > 0.8 ? Math.max(0, 1 - (beat % 1) * 2.5) : 0
    return mix(shine(hue(i), swell(s * (0.35 + noise(i + 9) * 0.35) + noise(i + 40))), WHITE, flash)
  },
  // Parade: the colors march along the wire, one bulb at a time.
  (i, s) => {
    const steps = s * 1.6
    const slide = Math.min(1, (steps % 1) * 2.5)
    return mix(hue(i - Math.floor(steps)), hue(i - Math.floor(steps) - 1), slide)
  },
  // Comet: a white spark runs back and forth and leaves the bulbs glowing behind it.
  (i, s, count) => {
    const lap = Math.max(1, count - 1)
    const at = mod(s * 9, lap * 2)
    const isGoing = at < lap
    const behind = isGoing ? at - i : i - (lap * 2 - at)
    return behind < 0 ? shine(hue(i), 0) : mix(shine(hue(i), Math.exp(-behind / 6)), WHITE, Math.max(0, 0.9 - behind * 0.6))
  },
  // Two by two: odd and even bulbs trade places on the beat.
  (i, s) => shine(hue(i), Math.min(1, Math.max(0, swell(s * 0.6 + mod(i, 2) / 2) * 1.8 - 0.4))),
  // Waves: bright swells roll along.
  (i, s) => shine(hue(i), swell(i / 7 - s * 0.45)),
]

export const nextShow = (s: number): number => (Math.floor(s / SHOW) + 1) * SHOW

const bulb = (i: number, s: number, count: number): Rgb => {
  const at = Math.floor(s / SHOW)
  const now = SHOWS[mod(at, SHOWS.length)]?.(i, s, count) ?? WHITE
  const fade = (s % SHOW) / FADE
  return fade >= 1 ? now : mix(SHOWS[mod(at - 1, SHOWS.length)]?.(i, s, count) ?? WHITE, now, fade)
}

/** One row: colored bulbs along a green wire, which catches the light of the bulbs beside it. */
export const drawGarland = (width: number, s: number): Canvas => {
  const c = createCanvas(width, 1)
  put(c, 0, 0, '~'.repeat(width), { fg: hex(WIRE) })
  const count = Math.floor(width / BULB_COLUMNS)
  const start = Math.floor((width - (count - 1) * BULB_COLUMNS - 1) / 2)
  for (let i = 0; i < count; i += 1) {
    const x = start + i * BULB_COLUMNS
    const color = bulb(i, s, count)
    // Dim bulbs leave the wire green.
    const light = Math.max(0, (Math.max(...color) - 150) / 105)
    put(c, x, 0, '●', { fg: hex(color) })
    for (const side of [x - 1, x + 1]) {
      put(c, side, 0, '~', { fg: hex(mix(WIRE, color, light * 0.55)) })
    }
  }
  return c
}
