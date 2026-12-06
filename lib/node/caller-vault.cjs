'use strict'
// THE VAULT OF A NATIVE'S CALLERS (core step 920-4; Roma, Telegram 4172: «каждый кастомный элемент сам платил за свои поиски»). An element
// pays a native's provider with its own key: its agent asks the window `npm run ask-person -- … --secret <NAME> --for <native>`, the person
// types the key once, and the core writes it into ONE cell — `data/services/<native>/callers/<asker>/secrets.env` — which the native's
// skeleton (`lib/callers/callers.mjs` of the native template) reads at every call: no restart, no other element sees it.
// 🔒 Asked only for a name the native's card declares as an integration with `payer: "caller"` (an element may not write anything else
//    into a native's folder); the cell is the asker's own — named by its key, never by its words; never the native itself.
// 🔒 Mode 0640: on a server the data folder carries an ACL for the native's user (`u:fe-<id>:rwX`, server-wall §2) and a file's group bits
//    are the ACL mask — 0600 would lock the native out of the key it needs; «other» stays closed (the folder is 2770).
// 🔒 The value is never logged, returned or kept anywhere else.
const fs = require('node:fs')
const path = require('node:path')
const secrets = require('./person-secrets.cjs')

const ID = /^[a-z][a-z0-9-]{0,39}$/
const MODE = 0o640

/** The integration of a native's card extension that a caller pays with its own key under `name`, or null. */
function callerIntegration(ext, name) {
  const list = Array.isArray(ext?.process) ? ext.process : []
  return list.find((p) => p && p.kind === 'integration' && p.env === name && p.payer === 'caller') ?? null
}

/** Why an element may not give a native this key — or null. `ext` — the native card's extension params (the core reads the card). */
function forRefusal({ ext, native, asker, name }) {
  if (!ID.test(String(native ?? ''))) return 'for is the id of a native element of this node'
  if (!ID.test(String(asker ?? '')) || asker === 'build') return 'only an element asks a key for a native — named by its own key'
  if (native === asker) return 'your own key goes into your own key file: --secret without --for'
  const bad = secrets.nameRefusal(name)
  if (bad) return bad
  if (!ext) return `«${native}» has no card the core can read`
  if (!callerIntegration(ext, name)) return `«${native}»'s card declares no integration ${name} paid by its caller (payer caller) — only such a key goes into its vault`
  return null
}

/** The cell of one caller in one native's vault. */
const cellFile = (root, native, asker) => path.join(root, 'data', 'services', native, 'callers', asker, 'secrets.env')

/** Write `name=value` into the asker's cell of the native (atomic, 0640). false — refused, nothing written. */
function writeCallerSecret(root, native, asker, name, value) {
  if (!ID.test(String(native ?? '')) || !ID.test(String(asker ?? '')) || asker === 'build' || native === asker) return false
  if (secrets.nameRefusal(name) || secrets.valueRefusal(value)) return false
  const file = cellFile(root, native, asker)
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    let raw = ''
    try { raw = fs.readFileSync(file, 'utf8') } catch { /* a new cell */ }
    const lines = raw.split(/\r?\n/).filter((l) => l !== '' && !l.startsWith(`${name}=`))
    lines.push(`${name}=${secrets.envValue(value)}`)
    const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
    fs.writeFileSync(tmp, `${lines.join('\n')}\n`, { encoding: 'utf8', mode: MODE })
    try { fs.chmodSync(tmp, MODE) } catch { /* Windows keeps no POSIX modes */ }
    fs.renameSync(tmp, file)
    return true
  } catch {
    return false
  }
}

module.exports = { callerIntegration, forRefusal, cellFile, writeCallerSecret, MODE }
