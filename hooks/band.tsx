import type { ClientModule } from 'claude-code'

import { draw } from './draw'
import { DURATION, SCENES, drawScene, drawWalk, homeRange } from './scenes'

export type BandProps = { width: number; isPaused: boolean }
/** `s` is seconds into the routine or the walk; `x` and `goal` are pixels. */
type State = { scene: number; s: number; x: number; goal: number; isWalking: boolean }

const FRAMES_PER_SECOND = 10
// A step that shares no factor with 20, so every routine plays before one repeats.
const NEXT = 7
const STILL_AT = 10

// The latest props, for the timer started on the first draw.
const latest = new WeakMap<object, BandProps>()

const spot = (width: number): number => {
  const [from, to] = homeRange(width)
  return from + Math.floor((Math.random() * (to - from)) / 2 + 0.5) * 2
}

const nextScene = (state: State, width: number): State => ({
  ...state, scene: (state.scene + NEXT) % SCENES.length, s: 0, goal: spot(width), isWalking: true,
})

const step = (state: State, width: number): State => {
  const s = state.s + 1 / FRAMES_PER_SECOND
  if (!state.isWalking) {
    return s < DURATION ? { ...state, s } : nextScene(state, width)
  }
  return state.x === state.goal ? { ...state, s: 0, isWalking: false } : { ...state, s, x: state.x + Math.sign(state.goal - state.x) }
}

const Band: ClientModule<BandProps, State> = (props, surface) => {
  const { width } = props
  latest.set(surface, props)
  const start = homeRange(width)[0]
  const state = surface.state ?? { scene: Math.floor(Math.random() * SCENES.length), s: 0, x: start, goal: start, isWalking: false }

  if (surface.state === undefined) {
    surface.setState(state)
    surface.every(1000 / FRAMES_PER_SECOND, () => {
      const now = latest.get(surface) ?? props
      if (surface.isWindowFocused && !surface.isMotionReduced && !now.isPaused) {
        surface.setState(step(surface.state ?? state, now.width))
      }
    })
    surface.onPointer(event => {
      if (event.type === 'down') {
        surface.setState(nextScene(surface.state ?? state, (latest.get(surface) ?? props).width))
      }
    })
  }

  const x = Math.min(state.x, homeRange(width)[1])
  if (surface.isMotionReduced) {
    return draw(surface.elements, drawScene(width, state.scene, x, STILL_AT))
  }
  return draw(surface.elements, state.isWalking ? drawWalk(width, x, state.s) : drawScene(width, state.scene, x, state.s))
}

export default Band
