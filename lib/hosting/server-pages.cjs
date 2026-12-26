// THE PAGES A SERVER SHOWS WHEN AN ELEMENT IS SILENT (node step 982; Roma, 2026-12-17, Telegram 1979). `data/pages/` of a node on its own
// server: `<id>/site/**` — the element's public pages as plain files, `<id>/image/i-<url>` — its resized pictures, `<id>/copy.json` — of which
// version; `.off/<id>.html` — the page «switched off», there exactly while a PERSON keeps the element off. nginx asks the element first and
// comes here only when it is silent (lib/hosting/nginx.mjs, `pagesOf`); nothing here is asked while the element answers.
// 🔒 Who writes: the node's user only, from the element's own answers (lib/web4-items/page-snapshot.mjs, `overHttp`). Who reads: nginx's
// worker, an ordinary «other» — so folders 0755 and files 0644, all of it public already. `fractera-element walls` closes the node's files
// to others at a launch: `sync` opens these again at every start of the node (scripts/serve.mjs), after the walls.
// 🔒 A copy is written beside and swapped whole; a failed one leaves the previous. A computer (no server phase) keeps nothing here.
const fs = require('node:fs')
const path = require('node:path')
const { nodePhase } = require('./phase.cjs')
const power = require('../web4-items/element-power.cjs')

const ID_RE = /^[a-z][a-z0-9-]{0,39}$/
const KEEP_FREE = 1024 ** 3 // a copy never eats the last free gigabyte of the server's disk
const pagesRoot = (root) => path.join(root, 'data', 'pages')
const onServer = (root) => nodePhase(root) === 'live'
const offPage = (root, id) => path.join(pagesRoot(root), '.off', `${id}.html`)
const checked = (id) => { if (!ID_RE.test(String(id))) throw new Error(`server-pages: bad id ${id}`); return id }

function folder(d) { fs.mkdirSync(d, { recursive: true }); fs.chmodSync(d, 0o755) }
function put(file, buf) { fs.writeFileSync(file, buf); fs.chmodSync(file, 0o644) }

/** A path of a copy that may become a file under `base`: no climbing out, nothing a disk refuses. */
function inside(base, at) {
  const parts = String(at).split('/').filter(Boolean)
  if (!parts.length || parts.some((p) => p === '.' || p === '..' || /[\0\\]/.test(p) || Buffer.byteLength(p) > 250)) return null
  return path.join(base, ...parts)
}

/**
 * Write a whole copy and swap it in.
 * @param {string} root @param {string} id
 * @param {{ files: Map<string, Buffer>, redirects?: Record<string, string>, images?: Map<string, Buffer>, version?: string | null }} copy
 * @param {{ free?: () => number }} [opts]
 */
function publish(root, id, { files, redirects = {}, images = new Map(), version = null }, opts = {}) {
  checked(id)
  const base = pagesRoot(root)
  folder(base)
  const all = new Map(files)
  // an address that only led to another page (`/` → `/en`) shows that page itself: a visitor and a link's preview get it with no second step
  for (const [from, to] of Object.entries(redirects)) {
    const target = files.get(`${to.split(/[?#]/)[0].replace(/\/+$/, '')}.html`)
    const at = from === '/' ? '/index.html' : `${from}.html`
    if (target && !all.has(at)) all.set(at, target)
  }
  const bytes = [...all.values(), ...images.values()].reduce((n, b) => n + b.length, 0)
  const free = opts.free ? opts.free() : (() => { const s = fs.statfsSync(base); return s.bavail * s.bsize })()
  if (free - bytes < KEEP_FREE) return { ok: false, reason: 'no-space', bytes }
  const next = path.join(base, `.${id}.new`)
  const old = path.join(base, `.${id}.old`)
  fs.rmSync(next, { recursive: true, force: true })
  folder(next); folder(path.join(next, 'site')); folder(path.join(next, 'image'))
  const made = new Set()
  let written = 0
  for (const [at, buf] of all) {
    const file = inside(path.join(next, 'site'), at)
    if (!file) continue
    const dirs = []
    for (let d = path.dirname(file); d !== path.join(next, 'site') && !made.has(d); d = path.dirname(d)) dirs.unshift(d)
    try { for (const d of dirs) { folder(d); made.add(d) } put(file, buf); written++ } catch { /* a name that is a file and a folder at once: the first one stays */ }
  }
  for (const [name, buf] of images) if (/^i-[A-Za-z0-9._%~+-]{1,200}$/.test(name)) put(path.join(next, 'image', name), buf)
  const pages = [...all.keys()].filter((k) => k.endsWith('.html')).length
  put(path.join(next, 'copy.json'), JSON.stringify({ version, pages, files: written, images: images.size, bytes, at: new Date().toISOString() }) + '\n')
  fs.rmSync(old, { recursive: true, force: true })
  const now = path.join(base, id)
  if (fs.existsSync(now)) fs.renameSync(now, old)
  fs.renameSync(next, now)
  fs.rmSync(old, { recursive: true, force: true })
  return { ok: true, pages, files: written, images: images.size, bytes }
}

const state = (root, id) => { try { return JSON.parse(fs.readFileSync(path.join(pagesRoot(root), checked(id), 'copy.json'), 'utf8')) } catch { return null } }

/** The element is deleted or its site is closed: nothing of it is shown any more. `words: true` — the «switched off» page goes too. */
function remove(root, id, { words = false } = {}) {
  checked(id)
  for (const p of [id, `.${id}.new`, `.${id}.old`]) fs.rmSync(path.join(pagesRoot(root), p), { recursive: true, force: true })
  if (words) fs.rmSync(offPage(root, id), { force: true })
}

/** The page for what needs the living element while a person keeps it off: the «updating» page of this node with its own words. */
const OFF_WORDS = {
  en: { title: 'The site is switched off for now', heading: 'The site is switched off for now', line: 'Its public pages stay open; this part will work when the owner switches it on again.' },
  ru: { title: 'Сайт временно выключен', heading: 'Сайт временно выключен', line: 'Публичные страницы открыты, а эта часть заработает, когда владелец снова его включит.' },
}
function offHtml(root) {
  const src = fs.readFileSync(path.join(root, 'scripts', 'dedicated-server', 'updating.html'), 'utf8')
  const words = src.replace(/(<script type="application\/json" id="node-updating-words">)[\s\S]*?(<\/script>)/, (_, a, b) => `${a}\n${JSON.stringify(OFF_WORDS, null, 2)}\n${b}`)
  return words.replace(/<meta http-equiv="refresh"[^>]*>\n?/, '').replace(/<title>[^<]*/, `<title>${OFF_WORDS.en.title}`)
    .replace(/(id="node-updating-heading">)[^<]*/, `$1${OFF_WORDS.en.heading}`).replace(/(id="node-updating-line">)[^<]*/, `$1${OFF_WORDS.en.line}`)
}

/** `off` — a person switched the element off; an element that sleeps wakes on a call and never says «switched off». */
function markOff(root, id, off) {
  checked(id)
  if (!off) { fs.rmSync(offPage(root, id), { force: true }); return }
  folder(pagesRoot(root)); folder(path.join(pagesRoot(root), '.off'))
  put(offPage(root, id), offHtml(root))
}

/**
 * At every start of the node on its server: who is off, by the registry; the copies of elements that are gone or closed — away; the rights.
 * @param {string} root @param {{ id: string, off?: any }[]} services @param {(entry: any) => boolean} [closed] — is the element's site closed
 */
function sync(root, services, closed = () => false) {
  const base = pagesRoot(root)
  folder(base); folder(path.join(base, '.off'))
  const known = new Map(services.filter((s) => ID_RE.test(s.id)).map((s) => [s.id, s]))
  for (const [id, s] of known) markOff(root, id, power.switchedOff(s))
  for (const f of fs.readdirSync(path.join(base, '.off'))) if (!known.has(f.replace(/\.html$/, ''))) fs.rmSync(path.join(base, '.off', f), { force: true })
  for (const d of fs.readdirSync(base)) {
    if (d === '.off') continue
    if (!known.has(d) || closed(known.get(d))) fs.rmSync(path.join(base, d), { recursive: true, force: true })
  }
  ;(function open(d) {
    fs.chmodSync(d, 0o755)
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) open(p)
      else if (e.isFile()) fs.chmodSync(p, 0o644)
    }
  })(base)
}

module.exports = { pagesRoot, onServer, publish, state, remove, markOff, offHtml, sync, OFF_WORDS }
