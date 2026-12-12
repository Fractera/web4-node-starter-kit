// Node step 958-5: Fractera's fresh catalog cards reach old nodes live — a card marked after a node's catalog stands in its design library
// and is handed by its fingerprint, exactly like a catalog card; only Fractera's repository is read and only Fractera's store is trusted.
// Each group has its negative control. `npm run test:catalog-fresh`.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { FRESH_URL, FRESH_TTL_MS, freshCard, freshCards, freshCardsCopy, parseFresh } from '../lib/agent-kit/skills/catalog-fresh.mjs'
import { blobShaOfBuffer, folderShaOf } from './catalog/lib.mjs'
import { handSkill } from './catalog/adopt.mjs'

let passed = 0
const ok = (c, what) => { assert.ok(c, what); passed++ }

const BODY = Buffer.from('---\nname: fresh-look\ndescription: a fresh design skill\n---\n# fresh-look\nDesign pages boldly.\n')
const BLOB = blobShaOfBuffer(BODY)
const COMMIT = 'a'.repeat(40)
const CARD = { id: 'acme/looks@fresh-look', source: 'acme/looks', skill: 'fresh-look', subsection: 'Design & UI', licence: 'MIT', scripts: [], use: 'install', value: 'high', quality: 4, risks: [], summary: 'A fresh design skill.', why: 'Design pages.', folderSha: folderShaOf([['SKILL.md', BLOB]]), store: { repo: 'Fractera/fractera-skills-store', commit: COMMIT } }

// the shape: what a card must carry to be handed safely
ok(freshCard(CARD)?.store?.manifest === `https://raw.githubusercontent.com/Fractera/fractera-skills-store/${COMMIT}/manifest.json`, 'a whole card, its store is Fractera\'s')
ok(freshCard({ ...CARD, store: { repo: 'evil/store', commit: COMMIT } }).store === null, 'a foreign store is never trusted (negative)')
ok(freshCard({ ...CARD, folderSha: undefined }) === null, 'no fingerprint — no card (negative)')
ok(freshCard({ ...CARD, id: 'acme/looks@other' }) === null, 'an id that is not source@skill — no card (negative)')
ok(parseFresh(`${JSON.stringify(CARD)}\n{oops\n${JSON.stringify(CARD)}\n`).length === 1, 'a broken line skipped, a repeated card once')
ok(FRESH_URL.startsWith('https://raw.githubusercontent.com/Fractera/web4-node-starter-kit/'), 'read only from Fractera\'s repository')

const root = mkdtempSync(join(tmpdir(), 'fresh958-'))
try {
  // the live read: hourly, the last copy on silence and on 404
  let t = 1_797_000_000_000, calls = 0, mode = 'ok'
  const fetchFn = async (url) => {
    calls++
    if (mode === 'down') throw new Error('ECONNREFUSED')
    if (mode === '404') return { status: 404, headers: new Map(), text: async () => '404: Not Found' }
    return { status: 200, headers: new Map([['etag', '"1"']]), text: async () => `${JSON.stringify(CARD)}\n` }
  }
  const now = () => t
  mode = 'down'
  ok((await freshCards(root, { fetchFn, now })).length === 0 && calls === 1, 'no copy, the repository silent — none, no error (negative)')
  await freshCards(root, { fetchFn, now }); ok(calls === 1, 'a failed try waits its hour')
  t += FRESH_TTL_MS + 1; mode = 'ok'
  ok((await freshCards(root, { fetchFn, now }))[0]?.id === CARD.id && freshCardsCopy(root).length === 1, 'after the hour — the fresh card comes and is kept on disk')
  t += FRESH_TTL_MS + 1; mode = '404'
  ok((await freshCards(root, { fetchFn, now })).length === 1, 'a 404 keeps the last copy (negative)')

  // handed by its fingerprint from Fractera's store (the card's own store commit)
  const fetchOf = (body) => async (url) => {
    if (url === `https://raw.githubusercontent.com/Fractera/fractera-skills-store/${COMMIT}/manifest.json`) return Buffer.from(JSON.stringify({ skills: [{ id: CARD.id, path: 'skills/acme/looks/fresh-look', files: [['SKILL.md', BLOB]] }] }))
    if (url.endsWith('/SKILL.md') && url.includes(COMMIT)) return body
    throw new Error(`unexpected ${url}`)
  }
  const r = await handSkill(CARD.id, { root, to: 'test1', fetchBuf: fetchOf(BODY), github: false })
  ok(!r.error && r.archive && existsSync(r.archive) && r.sha256, `a fresh card is handed like a catalog card${r.error ? ` — ${r.error}` : ''}`)
  const bad = await handSkill(CARD.id, { root, to: 'test1', fetchBuf: fetchOf(Buffer.from('tampered')), github: false })
  ok(bad.error && /blob/.test(bad.error), 'a changed file is refused (negative)')
  // a changed fingerprint in the card → refused
  mkdirSync(join(root, 'data', 'node'), { recursive: true })
  writeFileSync(join(root, 'data', 'node', 'catalog-fresh.json'), JSON.stringify({ tried: t, cards: [{ ...CARD, folderSha: 'b'.repeat(16) }] }))
  const fp = await handSkill(CARD.id, { root, to: 'test1', fetchBuf: fetchOf(BODY), github: false })
  ok(fp.error && /fingerprint/.test(fp.error), 'a card whose fingerprint does not match the files is refused (negative)')
  // without the fresh copy the node does not know it
  rmSync(join(root, 'data', 'node', 'catalog-fresh.json'))
  const none = await handSkill(CARD.id, { root, to: 'test1', fetchBuf: fetchOf(BODY), github: false })
  ok(none.error && /is not among/.test(none.error), 'no fresh card — not in the catalog (negative)')
} finally { rmSync(root, { recursive: true, force: true }) }

console.log(`catalog fresh cards (958-5): ${passed} checks passed`)
