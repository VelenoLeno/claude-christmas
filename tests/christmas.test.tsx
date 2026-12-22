import { expect, test } from 'claude-code/testing'

import { drawPostcard } from '../hooks/postcard'
import { SHOW, drawGarland } from '../hooks/garland'

const isInk = (ch: string): boolean => (ch.length === 1 && ch >= ' ' && ch <= '~') || (ch >= '\u2580' && ch <= '\u259f')

/** Plain ASCII, and the block characters the logo itself is made of. */
const isDrawable = (cells: { ch: string }[][]): boolean => cells.every(row => row.every(({ ch }) => isInk(ch)))

const BAND = {
  plugin: 'christmas',
  component: 'AbovePrompt',
  surface: 'terminal',
  viewport: { columns: 100, rows: 40 },
  props: {
    hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 95,
    scroll: { offset: 0, bodyRows: 20 }, view: {},
  },
} as const

test('the postcard draws', async () => {
  for (let s = 0; s < 20; s += 0.4) {
    const cells = drawPostcard(s).cells.flat()
    expect(cells.every(({ ch }) => isDrawable([[{ ch }]]) || ch === '●' || ch === '•')).toBe(true)
    // Ornaments hang on the tree, never beside it.
    const ornaments = cells.filter(({ ch }) => ch === '●' || ch === '•')
    expect(ornaments.length === 9 && ornaments.every(({ bg }) => bg !== undefined)).toBe(true)
  }
})

test('the lights draw at every width through every show', async () => {
  for (const width of [20, 47, 95, 200]) {
    for (let s = 0; s < SHOW * 6; s += 0.7) {
      const { cells } = drawGarland(width, s)
      expect(cells.length === 1 && cells[0]?.length === width && cells[0].every(({ ch }) => ch === '~' || ch === '●')).toBe(true)
    }
  }
})

test('the lights play in the background too, and hold still for reduced motion and while collapsed', async $ => {
  for (const viewport of [{ columns: 100, rows: 40 }, { columns: 100, rows: 18 }]) {
    const ui = await $.ui.mount({ ...BAND, viewport })
    const look = async () => JSON.stringify(await ui.drawn({ in: 'lights' }))
    const isMoving = async () => {
      const before = await look()
      await ui.advance(1000)
      return (await look()) !== before
    }
    expect(await isMoving()).toBe(true)
    await ui.setWindowFocused(false)
    expect(await isMoving()).toBe(true)

    await ui.setMotionReduced(true)
    expect(await isMoving()).toBe(false)
    await ui.setMotionReduced(false)

    await ui.redraw({ ...BAND.props, isCollapsed: true })
    expect(await isMoving()).toBe(false)
    await ui.unmount()
  }
})

test('a click changes the light show', async $ => {
  const ui = await $.ui.mount(BAND)
  await ui.advance(1000)
  const before = JSON.stringify(await ui.drawn({ in: 'lights' }))
  await ui.pointer({ type: 'down', x: 5, y: 0, button: 'left' })
  await ui.advance(100)
  expect(JSON.stringify(await ui.drawn({ in: 'lights' })) === before).toBe(false)
  await ui.unmount()
})

test('the welcome card keeps the version, model and folder', async $ => {
  for (const isFullscreen of [true, false]) {
    const ui = await $.ui.mount({
      plugin: 'christmas', component: 'Welcome', surface: 'terminal', viewport: { columns: 80, rows: 40, isFullscreen },
      props: { version: '9.9.9', model: 'Some Model', plan: 'Some Plan', cwd: '~/Code', agent: null, isLive: true },
    })
    for (const text of [/Merry Christmas!/, /v9\.9\.9/, /Some Model/, /Some Plan/, /~\/Code/]) {
      expect(await ui.find({ type: 'Text', text })).toBeDefined()
    }
    await ui.unmount()
  }
})

test('snow falls behind the conversation, in the background too', async $ => {
  const ui = await $.ui.mount({
    plugin: 'christmas', component: 'Underlay', surface: 'terminal', props: { columns: 200, rows: 60, isWorking: false, view: {} },
  })
  await ui.setWindowFocused(false)
  const before = JSON.stringify(await ui.drawn({ in: 'snow' }))
  await ui.advance(2000)
  expect(JSON.stringify(await ui.drawn({ in: 'snow' })) === before).toBe(false)
  await ui.unmount()
})
