import { noise, put } from './canvas'
import type { Canvas } from './canvas'
import { C, light } from './colors'
import { HERO_WIDTH, hero } from './hero'
import { createPixels, disc, dot, line, overlay, rect, sprite, toCanvas } from './pixels'
import type { Pixels } from './pixels'
import {
  TREE_BAUBLES, bang, bigFlake, fire, fish, heart, house, mug, note, penguin, pine, present, reindeer, sleigh, snowman, steam, tree,
} from './sprites'

/** The band in character rows; each holds two pixel rows, and the last one is the snowy ground. */
export const HEIGHT = 7
const GROUND = HEIGHT * 2 - 2
/** Seconds one routine lasts. */
export const DURATION = 18
/** The narrowest band, in cells, that a whole routine fits. */
export const MIN_WIDTH = 46
const REACH = 74
const HOUSE_ROOM = 42
const HOUSE_FROM = 76

/** `ground` is the color he stands on where it is not snow: the caption is written on it. */
type Scene = { name: string; ground?: string; draw: (p: Pixels, x: number, s: number) => void }

const clamp = (n: number): number => Math.min(1, Math.max(0, n))
/** How far a move that starts at `from` and takes `length` seconds has come, eased, 0 to 1. */
const ease = (s: number, from: number, length: number): number => {
  const n = clamp((s - from) / length)
  return n * n * (3 - 2 * n)
}
const mix = (a: number, b: number, n: number): number => a + (b - a) * n
const between = (s: number, from: number, to: number): boolean => s >= from && s < to
/** Hops are one whole cell high, which keeps two-colored edges crisp. */
const hop = (s: number, tempo = 2): number => (Math.abs(Math.sin(s * Math.PI * tempo * 0.5)) > 0.6 ? -2 : 0)
const G = GROUND

const snowball = (p: Pixels, x: number, y: number) => disc(p, x, y, 3.2, 1.6, C.snow, C.shade)
const thrown = (p: Pixels, from: number, to: number, n: number) => snowball(p, mix(from, to, n), G - 7 - Math.sin(n * Math.PI) * 4)
/** Scenery sliding past for rides: one thing every `gap` pixels. */
const passing = (x: number, s: number, gap: number, speed: number, offset = 0): number => x + REACH - ((s * speed + offset) % gap)

export const SCENES: readonly Scene[] = [
  {
    name: 'building a snowman',
    draw: (p, x, s) => {
      const roll = ease(s, 0.5, 4)
      const isDone = s > 11.5
      const cx = x + 46
      if (roll < 1) {
        disc(p, mix(x + 25, cx, roll), G - 1.2 - roll * 1.3, 3 + roll * 7, 1.2 + roll * 1.4, C.snow, C.shade)
      }
      snowman(p, cx, G, [roll >= 1 ? 1 : 0, ease(s, 5.5, 0.7), ease(s, 7.5, 0.7), ease(s, 9.5, 0.7)])
      const isLifting = between(s, 5, 6.2) || between(s, 7, 8.2) || between(s, 9, 10.2)
      hero(p, x + roll * 11, G, s, {
        isWalking: roll > 0 && roll < 1, eyes: isDone ? 'happy' : undefined, dy: isDone ? hop(s) : 0,
        right: isDone || isLifting ? 'up' : 'out', left: isDone || isLifting ? 'up' : 'down',
      })
      if (isDone) heart(p, x + 62, 2 + Math.round(Math.sin(s * 3)))
    },
  },
  {
    name: 'snowball fight',
    draw: (p, x, s) => {
      const u = s % 9
      const px = x + 58
      const isHit = between(u, 2.2, 4)
      const isHurt = between(u, 5.8, 7.6)
      const isLaughing = u >= 7.6
      penguin(p, px, G + (isHurt || isLaughing ? hop(s, 4) : 0), { isHurt: isHit, flap: between(u, 4.2, 5.2) || isHurt || isLaughing })
      if (isHit) {
        rect(p, px + 1, G - 9, 8, 2, C.snow)
        for (const dx of [-5, -2, 11, 14]) dot(p, px + dx, G - 8 + (u - 2.2) * 5 + (dx % 3), C.shade)
      }
      if (between(u, 4.2, 5)) snowball(p, px - 4, G - 6)
      hero(p, x, G, s, {
        hat: 'beanie', eyes: isHurt ? 'ouch' : isHit || isLaughing ? 'happy' : undefined, dy: isHit || isLaughing ? hop(s, 4) : 0,
        right: u < 1.4 || isHit ? 'up' : u < 2.2 ? 'out' : 'down', left: isHit || isHurt ? 'up' : 'down',
      })
      if (u < 1.4) snowball(p, x + 19, G - 9)
      if (between(u, 1.4, 2.2)) thrown(p, x + 22, px, (u - 1.4) / 0.8)
      if (between(u, 5, 5.8)) thrown(p, px, x + 18, (u - 5) / 0.8)
      if (isHurt) {
        disc(p, x + 15, G - 4, 4, 1.6, C.snow, C.shade)
        rect(p, x + 5, G - 11, 10, 1, C.snow)
      }
    },
  },
  {
    name: 'ice skating',
    ground: C.blue,
    draw: (p, x, s) => {
      const turn = (s * Math.PI) / 4.5
      const at = x + 26 - Math.cos(turn) * 24
      const isRight = Math.sin(turn) > 0
      const isJump = Math.abs(Math.cos(turn)) < 0.4
      const lift = isJump ? -Math.round(Math.cos((Math.cos(turn) / 0.4) * (Math.PI / 2))) * 2 : 0
      rect(p, x - 6, G, 78, 2, C.blue)
      for (let i = 0; i < 3; i += 1) rect(p, x + 32 + i * 13, G + (i % 2), 6, 1, C.ice)
      hero(p, at, G, s, {
        hat: 'beanie', dy: lift, eyes: isJump ? 'wide' : undefined, left: isJump ? 'up' : isRight ? 'out' : 'down', right: isJump ? 'up' : isRight ? 'down' : 'out',
      })
      for (const foot of [4, 11]) rect(p, at + foot, G + lift, 6, 1, C.snow)
      if (!isJump) {
        for (let i = 0; i < 3; i += 1) dot(p, at + (isRight ? -2 - i * 3 : 21 + i * 3), G - 1 - ((i + Math.floor(s * 8)) % 2), C.ice)
      }
    },
  },
  {
    name: 'skiing',
    draw: (p, x, s) => {
      for (const offset of [0, 45]) pine(p, passing(x, s, 90, 22, offset), G)
      const bump = passing(x, s, 90, 22, 22)
      disc(p, bump, G, 9, 2.6, C.snow, C.shade)
      const gap = Math.abs(bump - (x + 10))
      const lift = gap < 24 ? -Math.round(Math.cos((gap / 24) * (Math.PI / 2))) * 2 : 0
      const isAir = lift < -1
      hero(p, x, G, s, { hat: 'beanie', goggles: true, hasLegs: false, dy: lift, left: isAir ? 'up' : 'out', right: isAir ? 'up' : 'out' })
      const ski = G - 1 + lift
      rect(p, x - 3, ski, 26, 1, C.red)
      rect(p, x + 23, ski - 1, 2, 1, C.red)
      for (const boot of [4, 12]) rect(p, x + boot, ski - 1, 4, 1, C.slate)
      if (!isAir) {
        line(p, x + 19, G - 6, x + 15, G - 1, C.mist)
        line(p, x, G - 6, x - 4, G - 1, C.mist)
        for (let i = 0; i < 3; i += 1) rect(p, x - 9 - ((s * 20 + i * 4) % 8), G - 8 + i * 3, 4, 1, C.flake)
      }
    },
  },
  {
    name: 'sledding',
    draw: (p, x, s) => {
      for (const offset of [20, 65]) pine(p, passing(x, s, 90, 26, offset), G)
      const bounce = s % 1.6 < 0.2 ? -2 : 0
      hero(p, x, G, s, { dy: bounce, hasLegs: false, eyes: 'happy', left: 'up', right: 'up' })
      const y = G - 4 + bounce
      rect(p, x - 4, y, 28, 2, C.red)
      rect(p, x + 24, y - 1, 2, 2, C.red)
      rect(p, x + 25, y - 2, 2, 1, C.red)
      for (const post of [0, 10, 18]) rect(p, x + post, y + 2, 2, 1, C.bark)
      rect(p, x - 5, y + 3, 32, 1, C.gold)
      rect(p, x + 27, y + 2, 2, 1, C.gold)
      for (let i = 0; i < 4; i += 1) dot(p, x - 7 - ((s * 24 + i * 5) % 9), G - 1 - (i % 3), C.shade)
    },
  },
  {
    name: 'hot cocoa break',
    draw: (p, x, s) => {
      const u = s % 9
      const near = ease(u, 3, 0.8) - ease(u, 6, 0.8)
      const isSip = near > 0.9
      const isHappy = u > 6.6
      hero(p, x, G, s, { right: near > 0.5 ? 'down' : 'out', eyes: isSip ? 'shut' : isHappy ? 'happy' : undefined })
      const mx = mix(x + 22, x + 16, near)
      const my = G - 8
      mug(p, mx, my)
      if (!isSip) steam(p, mx + 2, my - 1, s)
      if (isHappy) heart(p, x + 38, 5 - Math.round((u - 6.6) * 1.5))
    },
  },
  {
    name: 'trimming the tree',
    draw: (p, x, s) => {
      const each = 1.25
      const placed = Math.min(TREE_BAUBLES.length, Math.floor(s / each))
      const isDone = s > each * TREE_BAUBLES.length + 1.6
      const cx = x + 50
      tree(p, cx, G, s, isDone ? 99 : placed)
      const n = ease((s % each) / each, 0.35, 0.6)
      if (placed < TREE_BAUBLES.length) {
        const [dx, dy] = TREE_BAUBLES[placed] ?? [0, 0]
        rect(p, mix(x + 28, cx + dx - 1, n), mix(G - 9, G - 12 + dy, n), 2, 1, light(placed))
      } else if (!isDone) {
        const up = ease(s, each * TREE_BAUBLES.length, 1.4)
        rect(p, mix(x + 27, cx - 2, up), mix(G - 9, G - 12, up), 4, 1, C.glow)
      }
      hero(p, x + 8, G, s, { right: 'up', left: isDone ? 'up' : 'down', eyes: isDone ? 'happy' : undefined, dy: isDone ? hop(s) : 0 })
    },
  },
  {
    name: 'opening a present',
    draw: (p, x, s) => {
      const isShaking = between(s, 2, 6) && s % 1.3 < 0.7
      const isOpen = s > 6.5
      const gx = x + 32 + (isShaking && Math.floor(s * 10) % 2 === 0 ? 1 : 0)
      const up = ease(s, 6.5, 0.7)
      if (isOpen) penguin(p, gx + 6, G - Math.round(up * 2) * 2, { flap: Math.floor(s * 3) % 2 === 0 })
      present(p, gx, G, isOpen)
      if (isOpen) {
        const fly = clamp((s - 6.5) / 0.9)
        if (fly < 1) rect(p, gx + fly * 30, G - 7 - Math.sin(fly * Math.PI) * 5, 22, 2, C.red)
        for (let i = 0; i < 14; i += 1) {
          const fall = (s - 6.5 + noise(i) * 2.5) % 2.5
          rect(p, gx - 8 + noise(i + 9) * 40, fall * 4.4, 2, 1, light(i))
        }
      }
      if (between(s, 2, 6.5)) bang(p, x + 26, 1)
      hero(p, x, G, s, {
        eyes: isOpen ? 'happy' : s > 2 ? 'wide' : undefined, dy: isOpen ? hop(s) : 0, right: isOpen ? 'up' : 'out', left: isOpen ? 'up' : 'down',
      })
    },
  },
  {
    name: 'ice fishing',
    draw: (p, x, s) => {
      const isBite = between(s, 6, 8.2)
      const up = ease(s, 8.2, 1.2)
      const tip = x + 44
      rect(p, tip - 13, G, 28, 2, C.ice)
      rect(p, tip - 6, G, 14, 2, C.slate)
      const bend = isBite ? 1 : 0
      line(p, x + 20, G - 4, tip, 1 + bend, C.brown)
      line(p, x + 20, G - 5, tip, bend, C.brown)
      if (up === 0) {
        line(p, tip, 2 + bend, tip, G - 1, C.mist)
        rect(p, tip - 1, G - 2 + (isBite && s % 0.4 < 0.2 ? 1 : 0), 3, 1, C.red)
      } else {
        const y = Math.round(mix(G, 4, up))
        line(p, tip, 2, tip, y, C.mist)
        fish(p, tip - 10 + (s % 0.8 < 0.4 ? 0 : 2), y)
        for (let i = 0; i < 4; i += 1) dot(p, tip - 5 + i * 4, G - 1 - ((s * 6 + i * 2) % 3), C.ice)
      }
      if (isBite) bang(p, x + 26, 1)
      if (up === 1) heart(p, x + 60, 3 + Math.round(Math.sin(s * 3)))
      hero(p, x, G, s, { hat: 'beanie', right: 'out', left: up > 0 ? 'up' : 'down', eyes: up > 0 ? 'happy' : isBite ? 'wide' : undefined })
    },
  },
  {
    name: 'toasting marshmallows',
    draw: (p, x, s) => {
      const isBurning = between(s, 9, 12.5)
      const isEating = s > 13.5
      const back = ease(s, 12.5, 1)
      const tip = mix(x + 38, x + 24, back)
      fire(p, x + 54, G, s)
      line(p, x + 20, G - 4, tip, G - 5, C.brown)
      if (!isEating) {
        rect(p, tip, G - 7, 6, 3, s < 4.5 ? C.snow : s < 9 ? C.toast : C.bark)
        if (isBurning) sprite(p, tip, G - 11, s % 0.4 < 0.2 ? ['..o...', '.ooo..', 'ooYYoo', 'oYYYYo'] : ['...o..', '..ooo.', 'ooYYoo', 'oYYYYo'])
      }
      if (isBurning) bang(p, x + 26, 1)
      if (isEating) heart(p, x + 26, 4 - Math.round((s % 1.5) * 2))
      hero(p, x, G, s, {
        right: 'out', left: isBurning ? 'up' : 'down', eyes: isBurning ? 'wide' : isEating ? 'happy' : undefined, dy: isEating ? hop(s) : 0,
      })
    },
  },
  {
    name: 'catching a snowflake',
    draw: (p, x, s) => {
      const round = Math.floor(s / 6)
      const u = s % 6
      const spots = [40, 8, 46]
      const goal = spots[round] ?? 8
      const from = round === 0 ? 6 : (spots[round - 1] ?? 8)
      const run = ease(u, 0.8, 2.6)
      const at = x + mix(from, goal, run)
      const isCaught = u > 4
      hero(p, at, G, s, {
        hat: 'none', isWalking: run > 0 && run < 1, eyes: isCaught ? 'happy' : 'wide', left: 'up', right: 'up',
      })
      const fall = clamp(u / 4)
      const sway = isCaught ? 0 : Math.sin(u * 2.4) * 5
      bigFlake(p, x + goal + 3 + sway, mix(-5, G - 11, fall))
      if (isCaught && u > 4.5) heart(p, at + 24, 4 - Math.round((u - 4.5) * 2))
    },
  },
  {
    name: 'shoveling snow',
    draw: (p, x, s) => {
      const beat = 1.8
      const u = (s % beat) / beat
      const left = clamp(1 - Math.floor(s / beat) / 8)
      const isDone = left === 0
      const isUp = u > 0.45
      if (!isDone) disc(p, x + 48, G, 18 * Math.max(0.35, left), 8 * Math.max(0.3, left), C.snow, C.shade)
      disc(p, x - 4, G, 7, 1 + (1 - left) * 4, C.snow, C.shade)
      hero(p, x + 6, G, s, {
        hat: 'beanie', right: isDone || isUp ? 'up' : 'out', left: isDone ? 'up' : 'down', eyes: isDone ? 'happy' : isUp ? 'shut' : undefined, dy: isDone ? hop(s) : 0,
      })
      if (isDone) {
        line(p, x + 32, G - 9, x + 32, G - 3, C.brown)
        rect(p, x + 30, G - 3, 5, 3, C.mist)
      } else if (isUp) {
        line(p, x + 25, G - 7, x + 32, G - 10, C.brown)
        rect(p, x + 32, G - 11, 7, 2, C.mist)
        const n = (u - 0.45) / 0.55
        disc(p, mix(x + 34, x - 4, n), mix(G - 12, G - 4, n * n) - Math.sin(n * Math.PI) * 1, 4, 1.4, C.snow, C.shade)
      } else {
        line(p, x + 25, G - 5, x + 32, G - 2, C.brown)
        rect(p, x + 32, G - 2, 7, 2, C.mist)
      }
    },
  },
  {
    name: 'building an igloo',
    draw: (p, x, s) => {
      const cx = x + 50
      const built = clamp(s / 9)
      const isBuilt = built >= 1
      const enter = ease(s, 9.6, 2)
      const top = Math.round(mix(G, G - 11, built))
      for (let y = top; y < G; y += 1) {
        const half = 21 * Math.sqrt(Math.max(0, 1 - ((G - y - 0.5) / 11.5) ** 2))
        for (let dx = Math.round(-half); dx < half; dx += 1) {
          const course = Math.floor((G - 1 - y) / 2)
          const isJoint = (dx + 60 + course * 5) % 10 === 0
          dot(p, cx + dx, y, isJoint ? C.mist : (G - y) % 2 === 0 ? C.shade : C.snow)
        }
      }
      if (built > 0.5) {
        disc(p, cx, G, 9, 6, C.shade)
        disc(p, cx, G, 7, 5, C.ink)
      }
      if (enter < 1) {
        hero(p, x + enter * 38, G, s, {
          hat: 'beanie', isWalking: enter > 0, eyes: isBuilt ? 'happy' : undefined, right: !isBuilt && s % 1 < 0.5 ? 'up' : 'out',
        })
        if (!isBuilt && s % 1 < 0.5) rect(p, x + 21, G - 10, 8, 2, C.snow)
      } else {
        const isShut = s % 2.5 < 0.2
        rect(p, cx - 4, G - 3, 2, isShut ? 1 : 2, C.glow)
        rect(p, cx + 2, G - 3, 2, isShut ? 1 : 2, C.glow)
        if (s > 13) heart(p, cx + 24, 5 - Math.round((s % 2) * 1.5))
      }
    },
  },
  {
    name: 'winter nap',
    draw: (p, x, s) => {
      rect(p, x - 2, G - 8, 3, 8, C.bark)
      hero(p, x + 2, G, s, { hat: 'night', eyes: 'shut', left: 'none', right: 'none', hasLegs: false })
      rect(p, x + 1, G - 4, 24, 4, C.red)
      rect(p, x + 1, G - 4, 24, 1, C.snow)
      for (let i = 0; i < 4; i += 1) rect(p, x + 4 + i * 6, G - 2, 2, 1, C.glow)
      rect(p, x + 25, G - 5, 3, 5, C.bark)
      for (let i = 0; i < 2; i += 1) {
        const n = (s / 3 + i / 2) % 1
        sprite(p, x + 23 + n * 6, G - 7 - n * 5, ['bbbb', '..b.', '.b..', 'bbbb'])
      }
      if (s > 3) {
        dot(p, x + 35, 7, C.shade)
        disc(p, x + 39, 6, 2, 1, C.shade)
        disc(p, x + 58, 5, 17, 5.4, C.shade)
        disc(p, x + 58, 5, 15, 4.6, C.snow)
        present(p, x + 48, 10)
      }
    },
  },
  {
    name: 'penguin parade',
    draw: (p, x, s) => {
      const sway = Math.round(Math.sin(s * 0.7) * 6)
      for (let i = 0; i < 3; i += 1) penguin(p, x + i * 14 + sway, G + hop(s + i * 0.25, 2), { flap: Math.floor(s * 2 + i) % 2 === 0 })
      const isUp = s % 1 < 0.5
      const hx = x + 44 + sway
      hero(p, hx, G, s, { isWalking: true, eyes: 'happy', right: isUp ? 'up' : 'out', dy: isUp ? -2 : 0 })
      line(p, hx + 20, G - (isUp ? 8 : 3), hx + 22, G - (isUp ? 11 : 9), C.bark)
      rect(p, hx + 21, G - (isUp ? 12 : 10), 3, 1, C.glow)
    },
  },
  {
    name: 'singing carols',
    draw: (p, x, s) => {
      const isBeat = s % 1.2 < 0.6
      hero(p, x, G, s, { eyes: isBeat ? 'happy' : 'shut', right: 'out' })
      sprite(p, x + 20, G - 6, ['wwwwwWwwwwww', 'wmmmwWwmmmmw', 'wwwwwWwwwwww', 'RRRRRRRRRRRR'])
      penguin(p, x + 40, G - (isBeat ? 0 : 2), { isSinging: isBeat })
      penguin(p, x + 54, G - (isBeat ? 2 : 0), { isSinging: !isBeat })
      for (let i = 0; i < 4; i += 1) {
        const n = (s / 5 + i / 4) % 1
        note(p, x + 24 + i * 12 + Math.sin(s * 2 + i) * 2, mix(5, -4, n), light(i + 1))
      }
    },
  },
  {
    name: 'feeding a reindeer',
    draw: (p, x, s) => {
      const near = ease(s, 0.5, 3.5)
      const isEating = between(s, 4.5, 10)
      const isFed = s >= 10
      const nod = isEating && s % 0.7 < 0.35 ? 1 : 0
      reindeer(p, mix(x + 48, x + 34, near) + nod, G, s, near > 0 && near < 1)
      hero(p, x, G, s, { right: 'out', left: isFed ? 'up' : 'down', eyes: isFed ? 'happy' : undefined, dy: isFed ? hop(s) : 0 })
      const long = isFed ? 0 : isEating ? Math.max(3, Math.round(mix(12, 3, (s - 4.5) / 5.5))) : 12
      if (long > 0) {
        rect(p, x + 20, G - 6, 3, 2, C.green)
        rect(p, x + 23, G - 6, long - 2, 2, C.orange)
      }
      if (isFed) {
        heart(p, x + 24, 4 - Math.round((s % 2) * 2))
        heart(p, x + 50, 4 - Math.round(((s + 1) % 2) * 2))
      }
    },
  },
  {
    name: 'northern lights',
    draw: (p, x, s) => {
      for (let i = 24; i < REACH; i += 1) {
        const top = Math.round(0.4 + Math.sin(i / 9 + s * 0.6) * 0.9)
        const band = Math.sin(i / 7 + s * 0.8)
        const colors = band > 0.3 ? [C.green, C.green, C.pine] : band > -0.4 ? [C.blue, C.green, C.pine] : [C.violet, C.violet, C.blue]
        colors.forEach((color, k) => dot(p, x + i, top + k, color))
      }
      const isPeeking = s % 9 < 5
      for (const foot of [-6, 0, 6]) line(p, x + 32, G - 5, x + 32 + foot, G - 1, C.bark)
      line(p, x + 24, G - 5, x + 40, G - 7, C.gold)
      line(p, x + 24, G - 4, x + 40, G - 6, C.gold)
      rect(p, x + 40, G - 8, 2, 3, C.toast)
      hero(p, x + (isPeeking ? 4 : 0), G, s, { hat: 'beanie', eyes: isPeeking ? undefined : 'happy', left: isPeeking ? 'down' : 'up', right: isPeeking ? 'out' : 'up' })
      penguin(p, x + 54, G + (isPeeking ? 0 : hop(s)), { flap: !isPeeking })
    },
  },
  {
    name: "Santa's flying by",
    draw: (p, x, s) => {
      const sx = x + 76 - s * 9.5
      const drop = clamp((s - 7) / 1.5)
      const land = x + 40
      sleigh(p, sx, 1, s)
      hero(p, x, G, s, { eyes: s > 8.5 ? 'happy' : 'wide', left: s % 0.8 < 0.4 ? 'up' : 'down', right: s % 0.8 < 0.4 ? 'down' : 'up', dy: s > 8.5 ? hop(s) : 0 })
      if (s > 7) {
        const y = Math.round(mix(G - 5, G, drop * drop))
        rect(p, land, y - 4, 12, 4, C.green)
        rect(p, land + 4, y - 4, 4, 4, C.gold)
        rect(p, land + 3, y - 5, 6, 1, C.gold)
      }
      if (s > 9) heart(p, x + 24, 4 - Math.round((s % 2) * 2))
    },
  },
  {
    name: 'fireworks',
    draw: (p, x, s) => {
      const every = 2.4
      const u = s % every
      const shot = Math.floor(s / every)
      const cx = x + [36, 56, 44, 60, 34, 50, 46, 40][shot % 8]!
      const color = light(shot)
      const isBang = u > 0.8
      for (const tube of [34, 46, 58]) {
        rect(p, x + tube, G - 2, 6, 2, C.slate)
      }
      if (!isBang) {
        const y = mix(G - 3, 4, u / 0.8)
        rect(p, cx, y, 2, 1, C.glow)
        rect(p, cx, y + 1, 2, 2, C.orange)
      } else {
        const r = clamp((u - 0.8) / 0.5)
        const fade = u > 1.9
        for (let ray = 0; ray < 12; ray += 1) {
          const angle = (ray * Math.PI) / 6
          for (const reach of fade ? [1] : [0.45, 0.75, 1]) {
            const px = cx + 1 + Math.cos(angle) * 15 * r * reach
            const py = 4.5 + Math.sin(angle) * 5 * r * reach + (fade ? 1 : 0)
            rect(p, px, py, fade ? 1 : 2, 1, reach === 0.45 ? C.glow : color)
          }
        }
      }
      hero(p, x, G, s, { eyes: isBang ? 'happy' : 'wide', left: isBang ? 'up' : 'down', right: isBang ? 'up' : 'down', dy: isBang && u < 1.4 ? -2 : 0 })
    },
  },
]

const drawSetting = (p: Pixels, s: number, clear: readonly [number, number]) => {
  rect(p, 0, GROUND, p.width, 2, C.snow)
  // Snow stays out of the way of whatever he is doing.
  for (let i = 0; i < p.width / 9; i += 1) {
    const fx = noise(i + 90) * p.width + Math.sin(s * 0.8 + i) * 3
    const fy = (s * (1.4 + noise(i) * 1.2) + noise(i + 50) * GROUND) % GROUND
    if (fx < clear[0] || fx > clear[1]) dot(p, fx, fy, C.flake)
  }
  if (p.width / 2 >= HOUSE_FROM) house(p, p.width - 36, GROUND, s)
}

/** Where, in pixels, the little guy may start so that the whole routine fits. Always even. */
export const homeRange = (width: number): [number, number] => {
  const right = width * 2 - (width >= HOUSE_FROM ? HOUSE_ROOM : 0)
  return [12, Math.max(12, Math.floor((right - REACH) / 2) * 2)]
}

const caption = (c: Canvas, x: number, text: string, ground: string = C.snow) =>
  put(c, x, HEIGHT - 1, text, { fg: ground === C.snow ? C.slate : C.snow, bg: ground, bold: true })

/** One frame of a routine, `s` seconds in. Its props fade in at the start and out at the end. */
export const drawScene = (width: number, scene: number, x: number, s: number): Canvas => {
  const p = createPixels(width * 2, HEIGHT * 2)
  const { name, ground, draw } = SCENES[scene % SCENES.length]!
  drawSetting(p, s, [x - 12, x + REACH])
  const layer = createPixels(p.width, p.height)
  draw(layer, x, s)
  const shown = Math.min(clamp((s + 0.1) / 0.5), clamp((DURATION - s) / 0.5))
  overlay(p, layer, i => shown >= 1 || noise(i) < shown)
  const c = toCanvas(p)
  caption(c, x / 2, name, ground)
  return c
}

/** One frame of the stroll between two routines. */
export const drawWalk = (width: number, x: number, s: number): Canvas => {
  const p = createPixels(width * 2, HEIGHT * 2)
  drawSetting(p, s, [x - 4, x + HERO_WIDTH + 4])
  hero(p, x, GROUND, s, { isWalking: true, left: s % 0.6 < 0.3 ? 'out' : 'down', right: s % 0.6 < 0.3 ? 'down' : 'out' })
  return toCanvas(p)
}
