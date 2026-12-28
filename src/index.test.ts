import { expect, it } from 'vitest'
import css from '@/index.css?raw'
import lightColors from '/android/app/src/main/res/values/colors.xml?raw'
import darkColors from '/android/app/src/main/res/values-night/colors.xml?raw'

/** Token di colore dichiarati nel blocco che comincia con `selector`, senza quelli che rimandano a un altro token. */
function colorTokens(selector: string) {
  const start = css.indexOf(`${selector} {`)
  const block = css.slice(start, css.indexOf('\n}', start))
  return [...block.matchAll(/(--color-[\w-]+):(?!\s*var\()/g)].map((m) => m[1]).sort()
}

it('ogni token di colore ha un valore nel tema scuro', () => {
  const light = colorTokens('@theme')
  expect(light).toContain('--color-bg')
  expect(colorTokens(":root[data-theme='dark']")).toEqual(light)
})

it('lo sfondo della finestra Android è uguale a --color-bg nei due temi', () => {
  const [light, dark] = [...css.matchAll(/--color-bg:\s*(#\w{6})/g)].map((m) => m[1].toUpperCase())
  expect(lightColors).toContain(`<color name="app_background">${light}</color>`)
  expect(darkColors).toContain(`<color name="app_background">${dark}</color>`)
})
