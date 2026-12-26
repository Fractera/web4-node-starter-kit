// The day theme only on a page the core draws for Telegram (core step 1004): Telegram's night colours are never taken, its day ones are, and
// its frame follows the page. The page's own script runs here on a stand-in of the browser. `--old` proves the negative: the lines as they
// stood before 1004 let the night in, and the same checks see it.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import vm from 'node:vm'

const DAY = createRequire(import.meta.url)('../lib/node/tg-app/day.cjs')
const OLD = "try{var th=JSON.parse(h.get('tgWebAppThemeParams')||'{}'),r=document.documentElement.style,m={secondary_bg_color:'--bg',text_color:'--fg',section_bg_color:'--card'};for(var k in m)if(th[k])r.setProperty(m[k],th[k]);if(!th.section_bg_color&&th.bg_color)r.setProperty('--card',th.bg_color)}catch(e){}"

const NIGHT = { bg_color: '#17212b', secondary_bg_color: '#0e1621', section_bg_color: '#17212b', text_color: '#f5f5f5', hint_color: '#708499', button_color: '#5288c1', button_text_color: '#ffffff' }
const LIGHT = { bg_color: '#ffffff', secondary_bg_color: '#f0f0f0', section_bg_color: '#ffffff', text_color: '#222222', hint_color: '#999999', button_color: '#40a7e3', button_text_color: '#ffffff' }

function run(script, themeParams, born = { '--bg': '#efeff4', '--card': '#fff', '--fg': '#000' }) {
  const css = { ...born }, posts = []
  const ctx = {
    h: new URLSearchParams(themeParams === undefined ? '' : `tgWebAppThemeParams=${encodeURIComponent(typeof themeParams === 'string' ? themeParams : JSON.stringify(themeParams))}`),
    document: { documentElement: { style: { setProperty: (k, v) => { css[k] = v } } } },
    getComputedStyle: () => ({ getPropertyValue: (k) => ` ${css[k] ?? ''}` }),
    post: (t, d) => posts.push([t, d?.color]),
  }
  vm.runInNewContext(script, ctx)
  return { css, frame: posts.filter(([t]) => /color/.test(t)) }
}

const app = process.argv.includes('--old') ? OLD : DAY.APP
const night = run(app, NIGHT)
assert.equal(night.css['--bg'], '#efeff4', 'a night Telegram: the page keeps its day ground')
assert.equal(night.css['--fg'], '#000', 'a night Telegram: the page keeps its dark letters')
assert.deepEqual(night.frame, [['web_app_set_header_color', '#efeff4'], ['web_app_set_background_color', '#efeff4']], "Telegram's frame takes the page's day colour")

const light = run(app, LIGHT)
assert.equal(light.css['--bg'], '#f0f0f0', "a day Telegram: its own colours are taken")
assert.equal(light.css['--btn'], '#40a7e3')
assert.equal(light.frame[0][1], '#f0f0f0', 'the frame follows them')

for (const [name, half] of [['a dark section on a light page', { ...LIGHT, section_bg_color: '#17212b' }], ['a dark ground of the page', { ...LIGHT, secondary_bg_color: '#0e1621' }], ['no ground named', { text_color: '#f5f5f5' }], ['a colour that is not one', { ...LIGHT, bg_color: 'url(x)' }]])
  assert.equal(run(app, half).css['--fg'], '#000', `${name}: nothing is taken`)
for (const broken of [undefined, '{', 'null', '[]']) assert.equal(run(app, broken).css['--bg'], '#efeff4', `the launch says ${broken}: the page stands`)

assert.equal(run(DAY.APP, { bg_color: '#ffffff', text_color: '#111111' }).css['--card'], '#ffffff', 'no section colour: the ground is the card')
assert.equal(run(DAY.WINDOW, NIGHT).css['--card'], '#fff'); assert.equal(run(DAY.WINDOW, LIGHT).css['--card'], '#ffffff')
assert.equal(run(DAY.PLAIN, NIGHT).css['--fg'], '#000'); assert.equal(run(DAY.PLAIN, LIGHT).css['--fg'], '#222222')
assert.deepEqual(run(DAY.FORM, NIGHT, { '--bg': '#fff', '--fg': '#111' }).frame[0], ['web_app_set_header_color', '#ffffff'], 'a short colour is told to Telegram in full')
assert.equal(run(DAY.FORM, LIGHT, { '--bg': '#fff' }).css['--field'], '#f0f0f0')

// every page of the core that reads Telegram's colours does it through this script
const { readFileSync, readdirSync } = await import('node:fs')
const pages = [...readdirSync('lib/node/tg-app').filter((f) => f.endsWith('.cjs') && f !== 'day.cjs').map((f) => `lib/node/tg-app/${f}`), 'app/api/node/secret-entry/route.ts']
const own = pages.filter((p) => /tgWebAppThemeParams/.test(readFileSync(p, 'utf8')))
assert.deepEqual(own, [], 'a page reads the colours by lines of its own')
console.log("===TG_DAY_OK=== Telegram's night is never taken, its day is; the frame follows the page; one script for every page")
