import type { ClientModule } from 'claude-code'

import { draw } from './draw'
import { drawGarland, nextShow } from './garland'

export type LightsProps = { width: number; isPaused: boolean }

const FRAMES_PER_SECOND = 8
// A moment of the first show with bright and dim bulbs side by side.
const STILL_AT = 5

// The latest props, for the timer started on the first draw.
const latest = new WeakMap<object, LightsProps>()

/** The state is the seconds played. It runs on while the window is in the background. */
const Lights: ClientModule<LightsProps, number> = (props, surface) => {
  latest.set(surface, props)

  if (surface.state === undefined) {
    surface.setState(0)
    surface.every(1000 / FRAMES_PER_SECOND, () => {
      if (!surface.isMotionReduced && latest.get(surface)?.isPaused !== true) {
        surface.setState((surface.state ?? 0) + 1 / FRAMES_PER_SECOND)
      }
    })
    surface.onPointer(event => {
      if (event.type === 'down') {
        surface.setState(nextShow(surface.state ?? 0))
      }
    })
  }

  const s = surface.isMotionReduced ? STILL_AT : (surface.state ?? 0)
  return draw(surface.elements, drawGarland(props.width, s))
}

export default Lights
