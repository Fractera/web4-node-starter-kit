// Node step 958: the design studio knows which skills have a living page on the showcase (https://design.fractera.ai) — the badge
// «Превью». fractera.ai's letter, Roma 621/623 there, 907 «пожалуйста сам» here. The showcase is read live at most once an hour, its
// silence never breaks the list, and it gives links only. Each group has its negative control. `npm run test:design-previews`.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { designPreviews, previewKey, previewMap, safePage, SHOWCASE, withPreviews, PREVIEWS_TTL_MS } from '../lib/main-agent/design-previews.mjs'
import { designLibrary, oneList, previewsFirst } from '../lib/main-agent/design-skills.mjs'

let passed = 0
const ok = (c, what) => { assert.ok(c, what); passed++ }

// the join key: the base's mark and the showcase's id differ, owner + name agree
ok(previewKey('pbakaus', 'impeccable') === 'pbakaus/impeccable' && previewKey('pbakaus/impeccable', 'Impeccable') === 'pbakaus/impeccable', 'base and catalog rows meet on owner + name')
ok(previewKey('', 'x') === '' && previewKey('a/b', '') === '', 'no owner or no name — no key (negative)')

// only a path on the showcase's own host
ok(safePage('/impeccable/') === `${SHOWCASE}/impeccable/`, 'a path on the showcase')
for (const bad of ['//evil.example/x', 'https://evil.example/', 'javascript:alert(1)', '/a/../../etc', 'impeccable/', '/x?y=<script>', null]) ok(safePage(bad) === null, `«${bad}» gives no badge (negative)`)

// the showcase's list → the map (today's shape, 2026-12-12)
const LIST = { version: 1, previews: [
  { id: 'pbakaus/impeccable@impeccable', source: 'pbakaus/impeccable', skill: 'impeccable', page: '/impeccable/', made: '2026-12-10' },
  { id: 'leonxlnx/taste-skill@design-taste-frontend', source: 'leonxlnx/taste-skill', skill: 'design-taste-frontend', page: '/design-taste-frontend/', made: '2026-12-10' },
  { id: 'evil/x@x', source: 'evil/x', skill: 'x', page: '//evil.example/x', made: '2026-12-12' },
] }
const map = previewMap(LIST)
ok(Object.keys(map).length === 2 && map['pbakaus/impeccable'].url === `${SHOWCASE}/impeccable/` && map['pbakaus/impeccable'].made === '2026-12-10', 'two safe pages, the foreign host dropped')

// one list: design-taste-frontend stood twice (base mark and catalog mark) — now once; the page goes first
const base = [{ mark: 'skill:leonxlnx:design-taste-frontend', name: 'design-taste-frontend', source: 'leonxlnx', origin: 'base' }, { mark: 'skill:pbakaus:impeccable', name: 'impeccable', source: 'pbakaus', origin: 'base' }]
const catalog = [{ mark: 'a/b@plain', name: 'plain', source: 'a/b', origin: 'catalog' }, { mark: 'leonxlnx/taste-skill@design-taste-frontend', name: 'design-taste-frontend', source: 'leonxlnx/taste-skill', origin: 'catalog' }]
const one = oneList({ own: [], base, catalog })
ok(one.length === 3 && one.filter((s) => s.name === 'design-taste-frontend').length === 1, 'a skill under two marks stands once')
ok(oneList({ own: [], base: [], catalog: [...catalog, { ...catalog[0] }] }).length === 2, 'the same mark twice — once (the old rule still holds)')
const shown = previewsFirst(withPreviews([one[2], ...one.slice(0, 2)], map))
ok(shown[0].preview && shown[1].preview && shown[2].name === 'plain' && shown[2].preview === null, 'skills with a page first, the rest keep their order and no badge')

// the live read: once an hour, the last copy on silence, no wait after a failed try
const root = mkdtempSync(join(tmpdir(), 'previews958-'))
try {
  let t = Date.parse('2026-12-12T20:00:00Z'), calls = 0, mode = 'ok'
  const fetchFn = async (url, init) => {
    calls++
    ok(url === `${SHOWCASE}/index.json` && init.signal, 'one GET of the showcase list with a time limit')
    if (mode === 'down') throw new Error('ECONNREFUSED')
    if (mode === 'broken') return { status: 200, headers: new Map([['etag', 'W/"2"']]), json: async () => { throw new SyntaxError('Unexpected token') } }
    if (mode === '304') { ok(init.headers['If-None-Match'] === 'W/"1"', 'the ETag goes back'); return { status: 304, headers: new Map() } }
    return { status: 200, headers: new Map([['etag', 'W/"1"']]), json: async () => LIST }
  }
  const now = () => t
  // no copy and the showcase closed → empty, no error
  mode = 'down'
  ok(Object.keys(await designPreviews(root, { fetchFn, now })).length === 0 && calls === 1, 'no copy, the showcase silent — no badges, no error (negative)')
  await designPreviews(root, { fetchFn, now })
  ok(calls === 1, 'a failed try waits its hour — no second wait')
  t += PREVIEWS_TTL_MS + 1; mode = 'ok'
  ok((await designPreviews(root, { fetchFn, now }))['pbakaus/impeccable'] && calls === 2, 'after the hour — asked again, the pages come')
  t += 30 * 60_000
  await designPreviews(root, { fetchFn, now })
  ok(calls === 2, 'within the hour — the disk copy, no call')
  t += PREVIEWS_TTL_MS; mode = '304'
  ok(Object.keys(await designPreviews(root, { fetchFn, now })).length === 2 && calls === 3, '304 — the copy stays')
  t += PREVIEWS_TTL_MS; mode = 'broken'
  ok(Object.keys(await designPreviews(root, { fetchFn, now })).length === 2 && calls === 4, 'broken JSON — the last copy (negative)')
  t += PREVIEWS_TTL_MS; mode = 'down'
  ok(Object.keys(await designPreviews(root, { fetchFn, now })).length === 2 && calls === 5, 'the showcase closed — the last copy (negative)')
  // a page added on the showcase reaches a node with no update: within an hour of its next ask
  t += PREVIEWS_TTL_MS; mode = 'ok'
  LIST.previews.push({ source: 'new/one', skill: 'fresh', page: '/fresh/', made: '2026-12-13' })
  ok((await designPreviews(root, { fetchFn, now }))['new/fresh'], 'a new page on the showcase — its badge comes by itself')
  // a broken copy on disk is no copy
  mkdirSync(join(root, 'data', 'node'), { recursive: true }); writeFileSync(join(root, 'data', 'node', 'design-previews.json'), '{oops')
  mode = 'down'
  ok(Object.keys(await designPreviews(root, { fetchFn, now })).length === 0, 'a broken disk copy — as no copy (negative)')
  // the library joins on every ask, even from its 10-minute keep
  const lib = await designLibrary(root, 'x', { search: async () => ({ own: [], base, catalog }), now, previews: async () => map, fresh: async () => [] })
  ok(lib[0].preview && lib.length === 3, 'the library carries «preview» and puts it first')
} finally { rmSync(root, { recursive: true, force: true }) }

console.log(`design previews (958): ${passed} checks passed`)
