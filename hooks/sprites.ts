import { noise } from './canvas'
import { C, light } from './colors'
import { disc, dot, line, rect, snap, sprite } from './pixels'
import type { Pixels } from './pixels'

export const penguin = (p: Pixels, left: number, base: number, o: { isHurt?: boolean; isSinging?: boolean; flap?: boolean } = {}): void => {
  const x = snap(left)
  const y = Math.round(base) - 8
  sprite(p, x, y, [
    '...ssss...',
    '.ssssssss.',
    o.isHurt === true ? '.skwwwwks.' : '.swkwwkws.',
    o.isSinging === true ? '.swwkkwws.' : '.swwoowws.',
    'sswwwwwwss',
    'sswwwwwwss',
    '.swwwwwws.',
    '..oo..oo..',
  ])
  if (o.flap === true) {
    rect(p, x - 2, y + 3, 2, 2, C.slate)
    rect(p, x + 10, y + 3, 2, 2, C.slate)
  }
}

/** A cabin seen from its gable end, 30 wide and 12 tall. */
export const house = (p: Pixels, x: number, base: number, s: number): void => {
  const y = base - 12
  for (let i = 0; i < 3; i += 1) {
    const at = (s / 3 + i / 3) % 1
    rect(p, x + 25 + at * 9, y + (at > 0.5 ? -1 : 0), at > 0.6 ? 2 : 3, 1, C.mist)
  }
  rect(p, x + 22, y + 2, 4, 5, C.bark)
  rect(p, x + 21, y + 1, 6, 1, C.snow)
  rect(p, x + 4, y + 6, 22, 6, C.brown)
  // Thick snow on both slopes, with a bulb on every other step.
  for (let row = 0; row < 7; row += 1) {
    const half = 3 + row * 2
    rect(p, x + 15 - half, y + row, half * 2, 1, C.brown)
    const thick = row === 0 ? half : 4
    rect(p, x + 15 - half, y + row, thick, 1, C.snow)
    rect(p, x + 15 + half - thick, y + row, thick, 1, C.snow)
  }
  for (let i = 0; i < 3; i += 1) {
    const half = 3 + (i * 2 + 1) * 2
    const beat = Math.floor(s * 1.2)
    rect(p, x + 15 - half + 2, y + i * 2 + 1, 2, 1, light(i + beat))
    rect(p, x + 15 + half - 4, y + i * 2 + 1, 2, 1, light(i + 2 + beat))
  }
  rect(p, x + 14, y + 4, 2, 2, C.glow)
  // A lit window in two panes over a snowy sill, and a red door with a wreath.
  rect(p, x + 6, y + 8, 8, 2, C.glow)
  rect(p, x + 9, y + 8, 2, 2, C.bark)
  rect(p, x + 5, y + 10, 10, 1, C.snow)
  rect(p, x + 18, y + 7, 6, 5, C.deepRed)
  rect(p, x + 20, y + 8, 2, 1, C.green)
  dot(p, x + 22, y + 10, C.glow)
}

/** Christmas tree, 22 wide, its trunk centred on `cx`. `lit` is how many ornaments are up; the star comes last. */
export const TREE_BAUBLES: readonly (readonly [number, number])[] = [[0, 2], [-4, 4], [4, 4], [0, 6], [-6, 7], [6, 7], [-2, 9], [8, 9], [-8, 9]]
export const tree = (p: Pixels, cx: number, base: number, s: number, lit = 99): void => {
  const y = base - 12
  const widths = [4, 8, 12, 8, 12, 16, 12, 18, 22]
  widths.forEach((width, i) => {
    rect(p, cx - width / 2, y + 1 + i, width, 1, i % 3 === 2 ? C.pine : C.green)
  })
  rect(p, cx - 2, y + 10, 4, 2, C.bark)
  TREE_BAUBLES.slice(0, lit).forEach(([dx, dy], i) => {
    const isOn = lit <= TREE_BAUBLES.length || (Math.floor(s * 1.5) + i) % 3 !== 0
    rect(p, cx + dx - 1, y + dy, 2, 1, isOn ? light(i) : C.snow)
  })
  if (lit > TREE_BAUBLES.length) {
    rect(p, cx - 1, y, 2, 1, C.glow)
    if (s % 1 < 0.5) {
      rect(p, cx - 4, y, 2, 1, C.gold)
      rect(p, cx + 2, y, 2, 1, C.gold)
    }
  }
}

export const pine = (p: Pixels, x: number, base: number): void => {
  ;[2, 4, 6, 4, 8, 10].forEach((width, i) => rect(p, x + 5 - width / 2, base - 8 + i, width, 1, i === 0 || i === 3 ? C.snow : C.pine))
  rect(p, x + 4, base - 2, 2, 2, C.bark)
}

/** The snowman's parts drop in one by one: each is 0 (not yet) to 1 (landed). */
export const snowman = (p: Pixels, cx: number, base: number, parts: readonly number[] = [1, 1, 1, 1]): void => {
  const [low = 0, middle = 0, head = 0, hat = 0] = parts
  const drop = (at: number) => -Math.round((1 - at) * 9)
  if (low > 0) disc(p, cx, base - 2.5, 10 * low, 2.6 * low, C.snow, C.shade)
  if (middle > 0) {
    disc(p, cx, base - 5.5 + drop(middle), 7, 2, C.snow, C.shade)
    if (hat >= 1) rect(p, cx - 4, base - 6, 8, 1, C.red)
  }
  if (head > 0) {
    rect(p, cx - 4, base - 9 + drop(head), 8, 3, C.snow)
    dot(p, cx - 3, base - 8 + drop(head), C.ink)
    dot(p, cx + 2, base - 8 + drop(head), C.ink)
    rect(p, cx - 1, base - 7 + drop(head), 3, 1, C.orange)
  }
  if (hat > 0) {
    rect(p, cx - 6, base - 10 + drop(hat), 12, 1, C.slate)
    rect(p, cx - 4, base - 12 + drop(hat), 8, 2, C.slate)
    if (hat >= 1) {
      line(p, cx - 13, base - 7, cx - 8, base - 5, C.bark)
      line(p, cx + 12, base - 7, cx + 7, base - 5, C.bark)
    }
  }
}

export const present = (p: Pixels, x: number, base: number, isOpen = false): void => {
  rect(p, x + 2, base - 5, 18, 5, C.green)
  rect(p, x + 9, base - 5, 4, 5, C.gold)
  if (!isOpen) {
    rect(p, x, base - 7, 22, 2, C.red)
    rect(p, x + 9, base - 7, 4, 2, C.gold)
    sprite(p, x + 5, base - 10, ['.yyy....yyy.', '.yy.yyyy.yy.', '...yyyyyy...'])
  }
}

export const heart = (p: Pixels, x: number, y: number): void => sprite(p, x, y, ['.rr..rr.', 'rrrrrrrr', '.rrrrrr.', '...rr...'])
export const bang = (p: Pixels, x: number, y: number): void => {
  rect(p, x, y, 2, 3, C.red)
  rect(p, x, y + 4, 2, 1, C.red)
}
export const note = (p: Pixels, x: number, y: number, color: string): void =>
  sprite(p, x, y, ['..xxx', '..x.x', 'xxx..', 'xx...'], { x: color })
export const bigFlake = (p: Pixels, x: number, y: number): void =>
  sprite(p, x, y, ['.bb...bb...bb.', '...bb.bb.bb...', 'bbbbbbiibbbbbb', '...bb.bb.bb...', '.bb...bb...bb.'])
export const fish = (p: Pixels, x: number, y: number): void =>
  sprite(p, x, y, [
    '......bbbbbbbb......', '...bbbbbbbbbbbb...bb', '.bwwbbbbbbbbbbbbbbbb', '.bwkbbbbbbbbbbbbbbbb', '...iiiiiiiiiiii...bb', '......iiiiii........',
  ])

export const mug = (p: Pixels, left: number, y: number): void =>
  sprite(p, snap(left), y, ['..wwwwww......', 'wwwwwwwwww....', 'bbbbbbbbbbbbbb', 'bbbbbbbbbb..bb', 'wwwwwwwwww..bb', 'wwwwwwwwwwbbbb', 'bbbbbbbbbb....', 'bbbbbbbbbb....'])

export const steam = (p: Pixels, x: number, y: number, s: number): void => {
  for (let i = 0; i < 3; i += 1) {
    for (let k = 0; k < 3; k += 1) {
      dot(p, x + i * 3 + Math.round(Math.sin(s * 3 + k * 1.4 + i)), y - k, C.mist)
    }
  }
}

export const fire = (p: Pixels, cx: number, base: number, s: number): void => {
  const beat = Math.floor(s * 7)
  for (let dx = -8; dx < 8; dx += 2) {
    const tall = Math.max(1, Math.round((1 - Math.abs(dx + 1) / 9) * 7 + noise(dx + beat * 3.1) * 2.4 - 0.8))
    rect(p, cx + dx, base - 2 - tall, 2, tall, C.red)
    if (tall > 2) rect(p, cx + dx, base - 2 - Math.round(tall * 0.65), 2, Math.round(tall * 0.65), C.orange)
    if (tall > 4) rect(p, cx + dx, base - 2 - Math.round(tall * 0.4), 2, Math.round(tall * 0.4), C.glow)
  }
  rect(p, cx - 11, base - 2, 22, 2, C.bark)
  rect(p, cx - 11, base - 2, 2, 2, C.toast)
  rect(p, cx + 9, base - 2, 2, 2, C.toast)
}

const REINDEER = [
  'N..N...N..N...............',
  'NN.N...N.NN...............',
  '.NNNN.NNNN................',
  '...nnnnnn.................',
  '..nnknnnnn................',
  'xxnnnnnnnn.............ww.',
  'xxnnnnnnnnnnnnnnnnnnnnnww.',
  '....nnnnrrrrnnnnnnnnnnnn..',
  '........nnnnnnnnnnnnnnnn..',
  '........nnnnnnnnnnnnnnnn..',
]
export const reindeer = (p: Pixels, left: number, base: number, s: number, isWalking: boolean): void => {
  const x = snap(left)
  sprite(p, x, base - 12, REINDEER, { x: s % 1.2 < 0.8 ? C.red : C.pink })
  const step = isWalking && Math.floor(s * 5) % 2 === 0 ? 1 : 0
  for (const leg of [9, 12, 19, 22]) {
    rect(p, x + leg - step, base - 2, 2, 2, C.bark)
  }
}

/** Santa's sleigh with one reindeer, flying left; about 44 wide and 7 tall. */
export const sleigh = (p: Pixels, left: number, y: number, s: number): void => {
  const x = snap(left)
  const isUp = Math.floor(s * 4) % 2 === 0
  sprite(p, x, y, [
    'N.N.............',
    '.nnn............',
    'rnnn..........n.',
    '..nnnnnnnnnnnn..',
    '...nnnnnnnnnn...',
    isUp ? '..nn......nn....' : '....nn......nn..',
  ])
  line(p, x + 14, y + 3, x + 23, y + 3, C.gold)
  sprite(p, x + 22, y - 1, [
    '.....rrrr...........',
    '....rrrrrr...yyyy...',
    '....cccccc..yyyyyy..',
    'rr..wwwwww.yyyyyyyrr',
    'rrrrrrrrrrrrrrrrrrrr',
    '.rrrrrrrrrrrrrrrrrr.',
    'yyyyyyyyyyyyyyyyyyyy',
  ])
}
