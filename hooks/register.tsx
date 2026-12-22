import type { Register } from 'claude-code'

import { draw } from './draw'
import { CARD_HEIGHT, CARD_WIDTH, drawPostcard } from './postcard'

// Room for the version, model and folder lines beside the postcard.
const WORDS_WIDTH = 24

export const register: Register = on => {
  on('ui.render', { component: 'Welcome' }, ($, e, next) => {
    const columns = e.viewport?.columns ?? 80

    if (e.surface !== 'terminal' || !e.props.isLive || columns < CARD_WIDTH) {
      return next(e)
    }

    const { Box, Client, Text } = $.ui.resolve(e)
    const { version, model, plan, cwd, agent } = e.props
    const details = [model, plan, cwd, agent === null ? '' : `@${agent}`].filter(line => line !== '')

    // The main screen cannot redraw rows that scrolled away, so the card moves in fullscreen alone.
    return (
      <Box flexDirection={columns >= CARD_WIDTH + WORDS_WIDTH ? 'row' : 'column'} columnGap={2}>
        {e.viewport?.isFullscreen === true ? (
          <Client key="card" module="./card.tsx" props={null} width={CARD_WIDTH} height={CARD_HEIGHT} />
        ) : (
          draw({ Box, Text }, drawPostcard(3))
        )}
        <Box flexDirection="column" flexShrink={1} justifyContent="center">
          <Text wrap="truncate-end" color="error" bold>Merry Christmas!</Text>
          <Text wrap="truncate-end" bold>Claude Code v{version}</Text>
          {details.map(line => (
            <Text dimColor wrap="truncate-end">{line}</Text>
          ))}
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, ($, e, next) => {
    const { hasSurvey, bodyColumns, isCollapsed } = e.props

    if (e.surface !== 'terminal' || hasSurvey || bodyColumns < 20) {
      return next(e)
    }

    const { Client } = $.ui.resolve(e)

    return (
      <Client
        key="lights"
        module="./lights.tsx"
        props={{ width: bodyColumns, isPaused: isCollapsed }}
        width={bodyColumns}
        height={1}
      />
    )
  })

  on('ui.render', { component: 'Underlay' }, ($, e, next) => {
    if (e.surface !== 'terminal') {
      return next(e)
    }

    const { Client } = $.ui.resolve(e)
    const { columns, rows } = e.props

    return <Client key="snow" module="./snowfall.tsx" props={{ columns, rows }} width={columns} height={rows} />
  })
}
