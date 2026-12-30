// WHAT THE NODE ITSELF WRITES INSIDE AN ELEMENT'S FOLDER — one list for everybody who asks «is this somebody's work?» (born in
// `element-code-state.ts`, 377 and 837-1; here since 983-2, because the builder's copy reads it outside TypeScript): the deployments
// board, the backup to GitHub, the builder's copy and its merge.
// 🔒 THE CONFIGS THAT CONFIG SENDS, `tsconfig.json` and `next-env.d.ts` (`next build` rewrites them), the install stamp and the agent's
// local settings are never an edit of the element — else every element would «wait for a deployment» for ever.
'use strict'

/** @type {RegExp[]} */
const NODE_WRITES = [/^DESIGN-CONFIG\//, /^APP-CONFIG\//, /^PLATFORM-CONFIG\//, /(^|\/)tsconfig\.json$/, /(^|\/)next-env\.d\.ts$/, /^\.install-stamp\.json$/, /^\.claude\/settings\.local\.json$/]

// 1032: what the installer leaves beside the code while it works — git pathspecs, so git does not even list these folders. ✗ The stand of the
// update, 28 Dec 2026: the packages moved aside until the new ones prove themselves (`node_modules.old-<time>`) are ignored by ONE of thirteen
// repositories; with them in the list an element fresh from its tag looked like somebody's unsaved work.
const TRACES = [':(exclude,glob)node_modules/**', ':(exclude,glob)node_modules.old-*/**', ':(exclude,glob).next*/**']

// 837-1: fields of the element's passport the NODE writes as working-process data, without a commit and without a build (the Telegram
// bots page, the Web4 switch, the calendar switch, payments, messenger settings — `writePassportField`, `element-web4.cjs`). A passport
// whose only difference from its last commit is in these fields waits for no deployment. ✗ measured on the server 2026-11-22: the
// Telegram bots page wrote `telegramBots` into Marketplace's passport, and the deployments board asked to rebuild the element.
const NODE_PASSPORT_FIELDS = new Set(['telegramBots', 'visibility', 'automation', 'payments', 'messengerSettings'])
const PASSPORT_PATHS = new Set(['OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json', 'OWN-SERVICE-PROPS.json'])

/**
 * Does the passport differ from its last commit ONLY in the node's own fields? `committed`/`now` — the two texts.
 * @param {string | null} committed @param {string | null} now @returns {boolean}
 */
function onlyNodePassportFields(committed, now) {
  if (committed === null || now === null) return false
  let a, b
  try { a = JSON.parse(committed); b = JSON.parse(now) } catch { return false }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (NODE_PASSPORT_FIELDS.has(k)) continue
    if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) return false
  }
  return true
}

// 1008-2: THE ELEMENT'S WORKING DATA — what its people and its agent write into the folder while it runs, not the code of its site: the
// person's own items of the Mini App's directions, the agent's records and the product quiz. The builder's merge asks no second check for
// them; a return to an earlier version (`version-back.mjs`) leaves them as they are now.
const ITEMS = /\/tg\/_projects\/(.+\/)?items\.json$/
const RECORDS = [/^development-docs\//, /^own\/development\//, ITEMS]
const WORK_DATA = [...RECORDS, /^OWN-SERVICE-PROPS\//, /^OWN-SERVICE-PROPS\.json$/]

/** What a return to an earlier version never touches — git pathspecs: the node's own files and the agent's records. */
const KEPT_ON_RETURN = [
  ':(exclude)DESIGN-CONFIG', ':(exclude)APP-CONFIG', ':(exclude)PLATFORM-CONFIG',
  ':(exclude,glob)**/tsconfig.json', ':(exclude,glob)**/next-env.d.ts', ':(exclude).install-stamp.json', ':(exclude).claude/settings.local.json',
  ':(exclude)development-docs', ':(exclude)own/development',
]

/**
 * The passport of the version that comes back, with the fields only the node writes as they stand NOW (the person's bots, the calendar's
 * switch, payments): `now` — the live text, `back` — that version's. → the text to write, or null when `back` needs nothing.
 * @param {string | null} now @param {string | null} back @returns {string | null}
 */
function passportBack(now, back) {
  let n, b
  try { n = JSON.parse(now ?? ''); b = JSON.parse(back ?? '') } catch { return null }
  const out = {}
  for (const k of Object.keys(b)) if (!NODE_PASSPORT_FIELDS.has(k)) out[k] = b[k]; else if (k in n) out[k] = n[k]
  for (const k of NODE_PASSPORT_FIELDS) if (k in n && !(k in out)) out[k] = n[k]
  return JSON.stringify(out) === JSON.stringify(b) ? null : `${JSON.stringify(out, null, 2)}\n`
}

module.exports = { NODE_WRITES, TRACES, NODE_PASSPORT_FIELDS, PASSPORT_PATHS, onlyNodePassportFields, ITEMS, RECORDS, WORK_DATA, KEPT_ON_RETURN, passportBack }
