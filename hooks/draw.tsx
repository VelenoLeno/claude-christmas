import type { ClientElements } from 'claude-code'

import { toRows } from './canvas'
import type { Canvas } from './canvas'

/** A canvas as one Text per row. */
export const draw = ({ Box, Text }: Pick<ClientElements, 'Box' | 'Text'>, canvas: Canvas) => (
  <Box flexDirection="column" flexShrink={0}>
    {toRows(canvas).map(runs => (
      <Text wrap="truncate-end">
        {runs.map(({ text, fg, bg, bold }) => (
          <Text
            {...(fg === undefined ? {} : { color: fg })}
            {...(bg === undefined ? {} : { backgroundColor: bg })}
            {...(bold === true ? { bold: true } : {})}
          >
            {text}
          </Text>
        ))}
      </Text>
    ))}
  </Box>
)
