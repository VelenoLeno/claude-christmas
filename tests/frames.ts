import { expect, test } from 'claude-code/testing'

import { DURATION, HEIGHT, SCENES, drawScene, drawWalk, homeRange } from '../hooks/scenes'

const isInk = (ch: string): boolean => (ch.length === 1 && ch >= ' ' && ch <= '~') || (ch >= '\u2580' && ch <= '\u259f')

/** Plain ASCII, and the block characters the logo itself is made of. */
export const isDrawable = (cells: { ch: string }[][]): boolean => cells.every(row => row.every(({ ch }) => isInk(ch)))

/** Draws every tenth of a second of every routine at one width, at both ends of the room he has. */
export const testFrames = (width: number): void => {
  for (let scene = 0; scene < 20; scene += 1) {
    test(`${width} wide: ${SCENES[scene]?.name}`, async () => {
      expect(SCENES).toHaveLength(20)
      for (const x of homeRange(width)) {
        for (let tick = 0; tick < DURATION * 10; tick += 1) {
          const { cells } = drawScene(width, scene, x, tick / 10)
          expect(cells.length === HEIGHT && cells.every(row => row.length === width) && isDrawable(cells)).toBe(true)
        }
        expect(isDrawable(drawWalk(width, x, 3).cells)).toBe(true)
      }
    })
  }
}
