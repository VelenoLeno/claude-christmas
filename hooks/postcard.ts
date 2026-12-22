import { noise } from './canvas'
import type { Canvas } from './canvas'
import { C } from './colors'
import { hero } from './hero'
import { createPixels, disc, dot, rect, toCanvas } from './pixels'
import { house, snowman, tree } from './sprites'

export const CARD_WIDTH = 52
export const CARD_HEIGHT = 11
const SKY = ['#0a1030', '#0c1339', '#0e1642', '#10194b', '#122052', '#14295b', '#163365', '#183d6f', '#194679'] as const
const GROUND = 18

export const drawPostcard = (s: number): Canvas => {
  const p = createPixels(CARD_WIDTH * 2, CARD_HEIGHT * 2)
  SKY.forEach((color, row) => rect(p, 0, row * 2, p.width, 2, color))
  for (let i = 0; i < 26; i += 1) {
    dot(p, noise(i + 3) * p.width, noise(i + 31) * 8, (Math.floor(s) + i) % 5 === 0 ? C.glow : '#7f95bd')
  }
  disc(p, 38, 4, 6, 3, '#f7e9b0')
  rect(p, 36, 3, 2, 1, '#d9c57c')
  rect(p, 0, GROUND, p.width, 4, C.snow)
  for (let i = 0; i < 14; i += 1) rect(p, noise(i + 70) * p.width, GROUND + 2 + (i % 2), 3, 1, C.shade)
  tree(p, 14, GROUND, s)
  snowman(p, 57, GROUND)
  house(p, 72, GROUND, s)
  hero(p, 26, GROUND, s, { eyes: s % 3.7 < 0.2 ? 'shut' : 'happy', left: s % 1.2 < 0.6 ? 'up' : 'down' })
  for (let i = 0; i < 24; i += 1) {
    const x = noise(i + 60) * p.width + Math.sin(s + i) * 3
    const y = (s * (1.5 + noise(i) * 1.5) + noise(i + 12) * GROUND) % GROUND
    if (SKY.some(color => color === p.at[Math.round(y) * p.width + Math.round(x)])) dot(p, x, y, '#dbe8f7')
  }
  return toCanvas(p)
}
