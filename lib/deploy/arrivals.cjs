'use strict'
// NEW ELEMENTS COME AFTER THE CORE (node step 1032, part 3; the plan: development-steps/new-steps/1032).
// ✗ fractera.ai, 2026-12-28: the new native of release 1.3.48 could not be installed there, and the whole node went back with it: a new
// element was installed together with the known ones and before the core, so its failure was the node's. Roma, that day (Telegram 5700):
// «Ошибка системная о будущем она будет проявляться и на других элементах поэтому зафиксируй её в том числе». Now scripts/node-update.mjs
// installs the known elements, builds the core and looks at the node; only then the new ones come, one at a time, and one that does not
// come in leaves alone. After the core and not before it: a new element may need the new core (`keys: own` of 1.3.48 did).
//   split(merged, ours)           the registry without the newcomers, and their entries apart;
//   enter(root, entry)            its entry goes into the registry on the disk, read again — others may have written it since the merge;
//   leave(root, arrival, say)     its process, its entry and the folder this update made go; its data folder and its logs stay;
//   askers(root, ids)             the elements whose environment names a newcomer's address and does not hold it yet;
//   neededBy(root, silent, list)  the newcomers that silent known elements ask for: the node's check waits for these before it judges;
//   room(root) · nameOf(root, entry)   the space for one more element · its name for a person.
// An arrival, kept in the update's state (a cut update goes on with it): { entry, at: waiting | coming | in | late, tries, folder (it stood
// here before this update), name, off, detail, log }.
const fs = require('node:fs')
const path = require('node:path')
const paths = require('../web4-items/paths.cjs')
const { readElementProps } = require('../web4-items/element-props.cjs')
const { displayName } = require('../web4-items/name-file.cjs')
const { pm2run } = require('./node-return.cjs')

const REGISTRY = (root) => path.join(root, 'WEB4-ITEMS-REGISTRY', 'web4-items.json')
const readText = (f) => { try { return fs.readFileSync(f, 'utf8') } catch { return null } }
const read = (root) => JSON.parse(fs.readFileSync(REGISTRY(root), 'utf8').replace(/^﻿/, ''))
const write = (root, reg) => fs.writeFileSync(REGISTRY(root), JSON.stringify(reg, null, 2) + '\n')
const dirOf = (root, s) => paths.itemDirAt(root, s.id, s.kind)

/** The merged registry in two: what this node knows, and the entries it has never had. No registry of its own: a fresh node, all of it is its own. */
function split(merged, ours) {
  if (!ours) return { registry: merged, news: [] }
  const known = new Set((ours.services ?? []).map((s) => s.id))
  const news = merged.services.filter((s) => !known.has(s.id))
  return { registry: { ...merged, services: merged.services.filter((s) => known.has(s.id)) }, news }
}

/** The entry into the registry, once. A port somebody took meanwhile is left out: the installer gives a free one. */
function enter(root, entry) {
  const reg = read(root)
  if (reg.services.some((s) => s.id === entry.id)) return
  const { port, ...rest } = entry
  write(root, { ...reg, services: [...reg.services, reg.services.some((s) => s.port === port) ? rest : entry] })
}

/** One that did not come in: nothing of it stays that the node would start, list or build. */
function leave(root, a, say = console.log) {
  const { entry } = a
  const dir = dirOf(root, entry)
  pm2run(root, ['delete', `fractera-svc-${entry.id}`])
  pm2run(root, ['save'])
  const reg = read(root)
  if (reg.services.some((s) => s.id === entry.id)) write(root, { ...reg, services: reg.services.filter((s) => s.id !== entry.id) })
  if (a.folder !== false) return
  try { fs.rmSync(dir, { recursive: true, force: true }) } catch (e) { say(`  ${entry.id}: его папка осталась (${e.code ?? e.message})`) }
}

/** The newcomers' addresses an element's example asks for, by the installer's own rule for a neighbour: [{ id, name }]. */
function addressesIn(example, ids) {
  const out = []
  let kind = 'derived'
  for (const line of String(example ?? '').split(/\r?\n/)) {
    const k = /^#\s*kind:\s*(derived|secret|foreign|own|element-key)\s*$/.exec(line)
    if (k) { kind = k[1]; continue }
    const id = /^([A-Z0-9_]+?)_(?:SERVICE_)?URL=/.exec(line)?.[1].toLowerCase().replace(/_/g, '-')
    if (kind === 'derived' && ids.includes(id)) out.push({ id, name: line.slice(0, line.indexOf('=')) })
  }
  return out
}
const askedBy = (root, s, ids) => {
  const dir = dirOf(root, s)
  const env = readElementProps(dir)?.env
  return env?.file ? { env: path.join(dir, env.file), asked: addressesIn(readText(path.join(dir, env.example ?? '.env.example')), ids) } : { env: null, asked: [] }
}

function askers(root, ids) {
  const { services } = read(root)
  const port = new Map(services.map((s) => [s.id, s.port]))
  return services.filter((s) => {
    if (ids.includes(s.id) || readText(path.join(dirOf(root, s), '.install-stamp.json')) === null) return false
    const { env, asked } = askedBy(root, s, ids)
    if (!asked.length) return false
    const holds = new Set((readText(env) ?? '').split(/\r?\n/))
    return asked.some((x) => !holds.has(`${x.name}=http://127.0.0.1:${port.get(x.id)}`))
  }).map((s) => s.id)
}

function neededBy(root, silent, list) {
  const ids = list.map((a) => a.entry.id)
  const asked = new Set(read(root).services.filter((s) => silent.includes(s.id)).flatMap((s) => askedBy(root, s, ids).asked.map((x) => x.id)))
  return list.filter((a) => asked.has(a.entry.id))
}

/** The packages and the build of one element, over the same margin as the update's own room (lib/deploy/node-return.cjs). Not measurable: ok. */
function room(root, { needMb = 1100, marginMb = Number(process.env.FRACTERA_UPDATE_MARGIN_MB) || 1024 } = {}) {
  try {
    const st = fs.statfsSync(root)
    const freeMb = Math.floor((Number(st.bavail) * Number(st.bsize)) / 1048576)
    return { ok: freeMb >= needMb + marginMb, freeMb, needMb: needMb + marginMb }
  } catch { return { ok: true, freeMb: null, needMb: null } }
}

function nameOf(root, entry) {
  return displayName(entry.id, { root, passportName: entry.a2a?.name ?? readElementProps(dirOf(root, entry))?.name ?? null, address: paths.addressOf(entry.id, root) ?? entry.address ?? entry.id })
}

module.exports = { split, enter, leave, askers, neededBy, addressesIn, room, nameOf }
