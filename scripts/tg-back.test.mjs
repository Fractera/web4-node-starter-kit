// 928 (Roma, Telegram 4516: «кнопку влево … не работает … решить её можно только при помощи полного выключения Telegram»): every page the
// core draws for a WebView answers Telegram's «Назад». Runs the shared script with a fake Telegram: the event from each of the three mobile
// receivers and from a web client's message goes back (or closes a first page); a page WITHOUT the script stays dead (negative control).
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const require = createRequire(import.meta.url)
const back = require('../lib/node/tg-app/back.cjs')
const page = require('../lib/node/tg-app/element-page.cjs')
let n = 0
const t = (name, fn) => { fn(); n++; console.log(`  ✓ ${name}`) }

function run(code, historyLength) {
  const posts = []; const listeners = []; let backs = 0
  const ctx = { history: { length: historyLength, back: () => { backs++ } }, post: (type, data) => posts.push([type, data]) }
  ctx.window = { addEventListener: (k, f) => { if (k === 'message') listeners.push(f) } }
  vm.runInNewContext(code, ctx)
  return { posts, listeners, w: ctx.window, backs: () => backs }
}

t('the button is shown at once', () => {
  const r = run(back.SCRIPT, 2)
  assert.equal(JSON.stringify(r.posts[0]), JSON.stringify(['web_app_setup_back_button', { is_visible: true }]))
})
for (const via of ['Telegram.WebView.receiveEvent', 'TelegramGameProxy.receiveEvent', 'TelegramGameProxy_receiveEvent', 'message']) {
  t(`a press through ${via} goes back to the screen that opened the page`, () => {
    const r = run(back.SCRIPT, 2)
    if (via === 'Telegram.WebView.receiveEvent') r.w.Telegram.WebView.receiveEvent('back_button_pressed', {})
    else if (via === 'TelegramGameProxy.receiveEvent') r.w.TelegramGameProxy.receiveEvent('back_button_pressed', {})
    else if (via === 'TelegramGameProxy_receiveEvent') r.w.TelegramGameProxy_receiveEvent('back_button_pressed', {})
    else r.listeners[0]({ data: JSON.stringify({ eventType: 'back_button_pressed', eventData: {} }) })
    assert.equal(r.backs(), 1, via)
  })
}
t('the first page closes the Mini App instead of a dead history.back()', () => {
  const r = run(back.SCRIPT, 1)
  r.w.Telegram.WebView.receiveEvent('back_button_pressed', {})
  assert.equal(r.backs(), 0)
  assert.ok(r.posts.some(([type]) => type === 'web_app_close'))
})
t('929: a page hook runs BEFORE going back (the key form lets go of its quiet request); no hook — back all the same', () => {
  const order = []
  const r = run(back.SCRIPT, 2)
  r.w.tgBeforeBack = () => order.push('hook')
  const realBack = r.w.Telegram.WebView.receiveEvent
  realBack('back_button_pressed', {})
  assert.equal(order.join(), 'hook')
  assert.equal(r.backs(), 1)
  const bare = run(back.SCRIPT, 2)
  bare.w.Telegram.WebView.receiveEvent('back_button_pressed', {})
  assert.equal(bare.backs(), 1, 'negative control: without a hook it still goes back')
})
t('another event does nothing', () => {
  const r = run(back.SCRIPT, 2)
  r.w.Telegram.WebView.receiveEvent('theme_changed', {})
  assert.equal(r.backs(), 0)
})
t('negative control: a page without the script leaves the press unheard', () => {
  const r = run("post('web_app_setup_back_button',{is_visible:true});", 2)
  assert.equal(r.w.Telegram, undefined)
  assert.equal(r.backs(), 0)
})
t('every core page opened FROM a Mini App screen carries the script', () => {
  assert.ok(page.signinHtml('ru', 'x').includes("back_button_pressed"), 'the Claude sign-in page')
  assert.ok(readFileSync(new URL('../app/api/node/secret-entry/route.ts', import.meta.url), 'utf8').includes('${back.SCRIPT}'), 'the key form')
  assert.ok(page.html('ru', 'x').includes("is_visible:false"), 'a native\'s first page hides it')
})
console.log(`===TG_BACK_OK=== ${n} passed`)
