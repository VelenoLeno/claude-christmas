import type { ClientModule } from 'claude-code'

import { draw } from './draw'
import { drawPostcard } from './postcard'

const Card: ClientModule<null, number> = (_, surface) => {
  if (surface.state === undefined) {
    surface.setState(0)
    surface.every(200, () => {
      if (surface.isWindowFocused && !surface.isMotionReduced) {
        surface.setState((surface.state ?? 0) + 0.2)
      }
    })
  }
  return draw(surface.elements, drawPostcard(surface.state ?? 0))
}

export default Card
