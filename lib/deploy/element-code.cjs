'use strict'
// WHAT RUNS OF AN ELEMENT AND WHAT LIES IN ITS FOLDER (node step 1008-2; born inside deploy-card.cjs) — the facts of git and of the install stamp,
// one place for everybody who puts an element live or brings a version back: the deploy card, the deployment itself, its door, the return.
// 🔒 A BUILD TAKES THE FOLDER, NOT THE COMMIT (✗ 2026-12-24 00:34: Geochron's unfinished landing, saved nowhere, went live while the stamp named
// the last commit). So whoever deploys asks `edits` first, and the deployment looks again at its end: `codeNow` before and after.
// The folder is always given; nothing is written here, no model. Plain JS: read by the core's process and by plain scripts.
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { spawnSync } = require('node:child_process')
const nodeWrites = require('../web4-items/node-writes.cjs')

const json = (file) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return null } }

/** git in the element's folder: its output, or null when it refused. */
function git(dir, args) {
  const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', windowsHide: true, timeout: 10_000, maxBuffer: 8 * 1024 * 1024 })
  return r.status === 0 ? r.stdout : null
}

const stampOf = (dir) => json(path.join(dir, '.install-stamp.json'))
const headOf = (dir) => git(dir, ['rev-parse', 'HEAD'])?.trim() || null

/** Is it built from commits of its own («<tag>+<commit>»: born on a node, or a native with work over its tag)? No — from a tag of Fractera. */
const ofCommits = (dir) => String(stampOf(dir)?.version ?? '').includes('+')

/** What the stamp names as running: the tail of its version, else the tag it was built from; null — nothing installed. */
function runningRef(dir) {
  const v = String(stampOf(dir)?.version ?? '')
  const ref = v.includes('+') ? v.split('+').pop() : v
  return ref && /^[\w./-]+$/.test(ref) ? ref : null
}

/** The commit that serves the site now, whole. */
function runningOf(dir) {
  const ref = runningRef(dir)
  return ref ? git(dir, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`])?.trim() || null : null
}

/** Somebody's unsaved files in this folder — without the files the node itself writes (the same list as the panel's page). */
function edits(dir) {
  const status = git(dir, ['status', '--porcelain', '--untracked-files=all', '--', '.', ...nodeWrites.TRACES]) ?? ''
  const all = status.split(/\r?\n/).filter(Boolean).map((l) => l.slice(3).replace(/^"|"$/g, '').split(' -> ').pop() ?? '').filter(Boolean)
  return all.filter((p) => {
    if (nodeWrites.NODE_WRITES.some((re) => re.test(p))) return false
    if (!nodeWrites.PASSPORT_PATHS.has(p)) return true
    let now = null
    try { now = fs.readFileSync(path.join(dir, p), 'utf8') } catch { /* gone */ }
    return !nodeWrites.onlyNodePassportFields(git(dir, ['show', `HEAD:${p}`]), now)
  })
}

/** The unsaved CODE a build of this folder would put live: an item the person has just added, the agent's records and the passport are written while
 *  the element runs — nobody's unfinished page, and no reason to stop a deployment or to ask the person again. */
const codeEdits = (dir) => edits(dir).filter((p) => !nodeWrites.WORK_DATA.some((re) => re.test(p)))

/** The fingerprint of the code as it lies: the files of the commit (its records aside — a commit of theirs changes nothing for a visitor) and every
 *  unsaved one as it is now. */
function printOf(dir, commit, changed) {
  const files = (git(dir, ['ls-tree', '-r', commit]) ?? commit).split('\n').filter((l) => { const p = l.slice(l.indexOf('\t') + 1).replace(/^"|"$/g, ''); return !nodeWrites.NODE_WRITES.some((re) => re.test(p)) && !nodeWrites.RECORDS.some((re) => re.test(p)) })
  const h = crypto.createHash('sha256').update(files.join('\n'))
  for (const p of [...changed].sort()) { let s = null; try { s = fs.statSync(path.join(dir, p)) } catch { /* deleted */ } h.update(`\n${p}:${s ? `${s.size}:${Math.round(s.mtimeMs)}` : 'gone'}`) }
  return h.digest('hex').slice(0, 16)
}

/** The code as it lies now: `{ head, edits }`; no commit — null. */
function codeNow(dir) {
  const head = headOf(dir)
  return head ? { head, edits: codeEdits(dir) } : null
}

/**
 * The refusal of a deployment that is to take only what is committed: the code of these elements that is in no commit; none — null.
 * @param {{ id: string, dir: string }[]} list @returns {{ reason: string, loose: { id: string, files: string[] }[] } | null}
 */
function looseEdits(list) {
  const loose = list.map(({ id, dir }) => ({ id, files: codeEdits(dir) })).filter((x) => x.files.length > 0)
  if (!loose.length) return null
  const said = loose.map((x) => `${x.id}: ${x.files.slice(0, 5).join(', ')}${x.files.length > 5 ? ` and ${x.files.length - 5} more` : ''}`).join('; ')
  return { reason: `loose-edits — these files are in no commit, and a build would take them as they are (${said}); commit the finished work first, then deploy`, loose }
}

/** What git compares to say whether two versions are different for a visitor: never the node's own files, the records, the person's items. */
const COMPARED = ['--', '.', ...nodeWrites.KEPT_ON_RETURN, ':(exclude,glob)**/tg/_projects/**/items.json']

/** Do two commits hold different code? */
const differs = (dir, a, b) => a !== b && git(dir, ['diff', '--quiet', a, b, ...COMPARED]) === null

/** A commit's words without the marks of the returns that made it: «Откат к 1a2b3c4: The map / Rollback to 1a2b3c4» → «The map». */
const plainSubject = (s) => String(s ?? '').replace(/^(?:Откат к [0-9a-f]{7,40}: )+/, '').replace(/(?: \/ Rollback to [0-9a-f]{7,40})+$/, '').trim()

module.exports = { git, stampOf, headOf, ofCommits, runningRef, runningOf, edits, codeEdits, looseEdits, printOf, codeNow, differs, plainSubject, COMPARED }
