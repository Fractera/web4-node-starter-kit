// Node step 955: a NATIVE element's cards live in Telegram as a custom element's do — «Ждёт вас» in its core-drawn Mini App and the card's
// window, the card message's «📲 Открыть» leading into it. ✗ 2026-12-12 09:25, fractera.ai, «Витрина дизайнов»: the card said «answer in
// the card's window (📲 Открыть)» — no button, no such section (Roma 825: «нативные шаблоны мы забыли??»). `npm run test:native-cards`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
let passed = 0
const ok = (c, what) => { assert.ok(c, what); passed++ }
const read = (...p) => readFileSync(join(ROOT, ...p), 'utf8')

// the page: its script parses, «Ждёт вас» stands after the fuel card and before the keys, a deep link opens the window
const page = require(join(ROOT, 'lib', 'node', 'tg-app', 'element-page.cjs'))
for (const lang of ['ru', 'en']) {
  const html = page.html(lang, 'x1')
  const js = html.match(/<script>([\s\S]*?)<\/script>/)[1]
  let parsed = true
  try { new Function(js) } catch { parsed = false }
  ok(parsed, `the native Mini App's script parses (${lang})`)
  ok(js.indexOf("var sec=PWK.section(a)") > js.indexOf("tg-element-fuel") && js.indexOf("var sec=PWK.section(a)") < js.indexOf('keysCard(a.keys);'), `«Ждёт вас» after the context and limits, before the keys (${lang}, Roma 833)`)
  ok(js.includes("if(PWK.open()){PWK.render(res.app);return}"), `?open=ask:<id> opens the card's window first (${lang})`)
}
// the window is the Pult's own code, not a copy
const cards = read('lib', 'node', 'tg-app', 'element-cards.cjs')
ok(cards.includes('${PW.SOURCE}') && cards.includes("require('./page-window.cjs')"), 'the Pult\'s tiles and window, shimmed — never a second copy')
ok(/ecall\(\{action:'card',act:act,id:b\.id/.test(cards), 'its acts go to the element door as «card»')
// the door: only its own cards; the engine a custom element uses
const door = read('lib', 'node', 'tg-app', 'element-door.ts')
ok(door.includes('ownCardAct(id, act, cardId, lang') && /a\.id === cardId && a\.by === id/.test(door), 'the door acts on ITS OWN cards only (own-card-act + a cancel of its own)')
ok(door.includes('if (body?.action === "transcribe")'), 'the answer\'s voice is transcribed by the node')
const state = read('lib', 'node', 'tg-app', 'state.ts')
ok(state.includes('asks: own.asks, notices: own.notices'), 'the native state carries its cards and notices')
// the message: a native's card leads into its Mini App's window
const tgs = read('lib', 'node', 'person-asks-telegram.cjs')
ok(/const t = m\.elementTarget\(root, b\.service\); if \(t\) ownUrl = `\$\{t\.url\}\$\{t\.url\.includes\('\?'\) \? '&' : '\?'\}open=ask:\$\{ask\.id\}`/.test(tgs), 'every element bot\'s card gets «📲 Открыть» into its own window, natives included')
ok(!/if \(!m\.isNative\(b\.service, root\)\) \{ const t = m\.elementTarget/.test(tgs), 'no native is turned away from the button any more')
// the kind line of its own card carries no name in its own Mini App
ok((read('lib', 'node', 'tg-app', 'page-window.cjs').match(/a\.self\?'':' · '\+\(a\.byName\|\|W\.mainName\)/g) || []).length === 2, 'tile and window drop the asker\'s name on an element\'s own cards')

console.log(`===NATIVE_CARDS_OK=== ${passed} checks: a native element's cards answer inside Telegram`)
