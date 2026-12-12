// Node step 950-1: the element's design studio asks the core — the library by pages of ten (Roma 506), «Сайт» of a skill, and the door
// that opens ONLY the caller's own space. Pure parts run for real (one list, pages, the 10-minute keep with a moving clock); the doors
// are contract checks of their source (they need the running core and an element's key — their live proof comes after the build of
// 950-7). Each group has its negative control. `npm run test:design-studio-door`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { designLibrary, oneList, pageOf, siteOf } from '../lib/main-agent/design-skills.mjs'
import { ELEMENT_DOORS, isElementDoor } from '../lib/node/element-doors.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
let passed = 0
const ok = (c, what) => { assert.ok(c, what); passed++ }

// «Сайт» of a skill: skills.sh, else GitHub, else none
ok(siteOf({ url: 'https://skills.sh/a/b/c', github: 'https://github.com/a/b' }) === 'https://github.com/a/b', 'the author\'s GitHub, never skills.sh (958, Roma 913)')
ok(siteOf({ url: 'https://skills.sh/a/b/c', github: null }) === null, 'skills.sh alone — no «Сайт» (negative)')
ok(siteOf({ url: 'javascript:alert(1)', github: 'http://evil' }) === null, 'nothing else is a site (negative)')

// one list: own, then base, then catalog, each once
const mk = (i, origin) => ({ mark: `m${i}`, name: `n${i}`, origin, url: null, github: null })
const found = { own: [mk(0, 'own')], base: [mk(1, 'base'), mk(2, 'base')], catalog: Array.from({ length: 25 }, (_, i) => mk(i, 'catalog')) }
const list = oneList(found)
ok(list.length === 25 && list[0].origin === 'own' && list[1].origin === 'base' && list[3].origin === 'catalog', 'one list, each skill once, own and base first')

// pages of ten with the set's stars and the history's marks
const p1 = pageOf(list, 0, 10, { starred: ['m4'], tried: { m5: { set: 1, won: false } } })
ok(p1.items.length === 10 && p1.next === 10 && p1.total === 25, 'page 1 — ten, the next starts at 10')
ok(p1.items.find((x) => x.mark === 'm4').starred === true && p1.items.find((x) => x.mark === 'm5').tried.won === false, 'stars and «проиграл» ride on the items')
const p3 = pageOf(list, 20, 10)
ok(p3.items.length === 5 && p3.next === null, 'the last page ends the list')
{ const c = pageOf(list, -7, 999); ok(c.items.length === 25 && c.items[0].mark === 'm0' && c.next === null, 'a cursor below zero starts at 0, a limit above 50 is 50') }

// the search is kept ten minutes per query; after it — asked again (negative control of the keep)
let calls = 0
let t = 0
const search = async () => { calls++; return found }
await designLibrary('/node', 'Серьёзный  сайт', { search, now: () => t, previews: async () => ({}), fresh: async () => [] })
await designLibrary('/node', 'серьёзный сайт', { search, now: () => t + 60_000, previews: async () => ({}), fresh: async () => [] })
ok(calls === 1, 'the same words within ten minutes — one search')
await designLibrary('/node', 'серьёзный сайт', { search, now: () => t + 11 * 60_000, previews: async () => ({}), fresh: async () => [] })
ok(calls === 2, 'after ten minutes — searched again (negative control)')

// the element's door: its own key only, its own space only
const door = readFileSync(join(ROOT, 'app', 'api', 'node', 'my-design', 'route.ts'), 'utf8')
ok(/^\/\/ @api /.test(door), 'the door names itself for check:api')
ok(/callerOf\(req\.headers\)/.test(door) && /"element" in c \? c\.element : null/.test(door), 'the caller is named by its key')
const readsAnId = (src) => /searchParams\.get\("(item|element|id)"\)|body\??\.(item|element)\b/.test(src)
ok(!readsAnId(door), 'no element id is ever read from the request')
ok(readsAnId(door + '\nconst x = body.item'), 'negative control: a body id would be caught')
ok(/return json\(\{ \.\.\.r, target \}, r\.ok \? 200 : 409\)/.test(door), 'a refused star answers 409')
ok(ELEMENT_DOORS.includes('/api/node/my-design') && isElementDoor('/api/node/my-design'), 'the wall lets the element reach it with its key')

// 950-8: a project file's prototypes end to end — `next` with the target, the element's `made`, a file's winner without a pin
ok(!/file-target-later/.test(door), 'a file target is no longer refused with 501')
ok(/nextPrototype\(req\.nextUrl\.origin, id, target\)/.test(door), '«next» carries the target')
ok(/act === "made"[\s\S]{0,80}target === "site"\) return json\(\{ ok: false, reason: "site-is-code"/.test(door), '«made» is a file\'s word — the site is read from its folder')
ok(/madeFilePrototype\(id, target, /.test(door) && /approveFilePrototype\(id, target, /.test(door), 'the report and the winner go to the caller\'s own space')
const fileApprove = door.slice(door.indexOf('act === "approve" && target !== "site"'), door.indexOf('if (act === "approve") {'))
ok(fileApprove.length > 0 && !/pinPrototype/.test(fileApprove) && /approveFilePrototype/.test(fileApprove), 'a file\'s winner is approved with no pin and no build')
ok(/pinPrototype/.test(door.slice(door.indexOf('if (act === "approve") {'))), 'negative control: the site\'s approve still pins')
const actions = readFileSync(join(ROOT, 'lib', 'main-agent', 'element-design-actions.ts'), 'utf8')
ok(/filePrototypeText\(/.test(actions) && /requestFilePrototype\(element, target, mark, id\)/.test(actions), 'the file\'s wake is recorded as the file\'s run')
ok(/files\.length > 0/.test(actions), 'a file prototype being built makes the element\'s one design pass busy')
const { filePrototypeText, sitePrototypeText } = await import('../lib/main-agent/design-wake.mjs')
const fileText = filePrototypeText({ id: 'cover-k9x2', mark: 'a/b@c', name: 'c', file: 'mh2k9x01ab3c4d', refs: [{ url: 'https://x.test/r.png', caption: 'обложка' }] })
ok(fileText.includes('npm run prototype -- new cover-k9x2 --skill "a/b@c" --file mh2k9x01ab3c4d') && fileText.includes('npm run prototype -- done cover-k9x2'), 'the file\'s order: new with --file, then done')
ok(/no code, no commit, no build/.test(fileText) && !/; commit\./.test(fileText) && fileText.includes('https://x.test/r.png — обложка'), 'data, never a commit; the references named')
const siteText = sitePrototypeText({ id: 'home-k9x2', mark: 'a/b@c', name: 'c', from: 'home' })
ok(!/--file/.test(siteText) && /; commit\./.test(siteText) && siteText.includes('--from home'), 'negative control: the site\'s order is code with a commit and no --file')

// the computer tab: a saved skill is a place in the site's set — the sixth answers 409 and the step says why
const tab = readFileSync(join(ROOT, 'app', 'api', 'node', 'element-design', 'route.ts'), 'utf8')
ok(/await starSkill\(element, "site"/.test(tab) && (tab.match(/, 409\)/g) ?? []).length >= 2, 'add-skill and set-test keep the cap')
const step = readFileSync(join(ROOT, 'components', 'element-design', 'design-skills-step.client.tsx'), 'utf8')
const words = readFileSync(join(ROOT, 'app', '[lang]', '(architectLayer)', '_i18n', 'element-design.i18n.ts'), 'utf8')
ok(/r\.reason === "limit-5"/.test(step) && /\{words\.limit\}/.test(step), 'the step shows the refusal')
ok((words.match(/\n  limit: "/g) ?? []).length === 2, 'its words in both languages')

console.log(`===DESIGN_STUDIO_DOOR_OK=== ${passed} checks: the library by tens, «Сайт», the element's own door, the cap on both doors, a file's next, made and winner`)
