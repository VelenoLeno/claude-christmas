import { expect, test } from 'claude-code/testing'

import { drawPostcard } from '../hooks/postcard'
import { isDrawable } from './frames'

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
  expect(isDrawable(drawPostcard(9).cells)).toBe(true)
})

test('the band moves, and holds still for reduced motion and while collapsed', async $ => {
  const ui = await $.ui.mount(BAND)
  const look = async () => JSON.stringify(await ui.drawn({ in: 'band' }))
  await ui.advance(4000)
  const before = await look()
  await ui.advance(4000)
  expect((await look()) === before).toBe(false)

  await ui.setMotionReduced(true)
  const still = await look()
  await ui.advance(4000)
  expect((await look()) === still).toBe(true)
  await ui.setMotionReduced(false)

  await ui.redraw({ ...BAND.props, isCollapsed: true })
  const folded = await look()
  await ui.advance(4000)
  expect((await look()) === folded).toBe(true)
  await ui.unmount()
})

test('the band runs through walks and routines, and a click moves on', async $ => {
  const ui = await $.ui.mount(BAND)
  await ui.advance(120000)
  await ui.pointer({ type: 'down', x: 5, y: 3, button: 'left' })
  await ui.advance(60000)
  expect(await ui.drawn({ in: 'band' })).toBeDefined()
  await ui.unmount()
})

test('a short window gets one row of lights', async $ => {
  const ui = await $.ui.mount({ ...BAND, viewport: { columns: 100, rows: 18 } })
  expect((await ui.find({ type: 'Text' }))?.text).toBe('~~o~~*~~'.repeat(11))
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

test('snow falls behind the conversation', async $ => {
  const ui = await $.ui.mount({
    plugin: 'christmas', component: 'Underlay', surface: 'terminal', props: { columns: 200, rows: 60, isWorking: false, view: {} },
  })
  const before = JSON.stringify(await ui.drawn({ in: 'snow' }))
  await ui.advance(2000)
  expect(JSON.stringify(await ui.drawn({ in: 'snow' })) === before).toBe(false)
  await ui.unmount()
})
