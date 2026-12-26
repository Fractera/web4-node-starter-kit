#!/usr/bin/env node
// THE ROUTER'S REPLAY ON REAL MESSAGES (node step 993; my proposal of Roma's review, Telegram 3258 p.5 — «прогнать твои настоящие
// сообщения «Роме 2» за две недели через новый маршрутизатор и сравнить с тем, что делал старый Штаб … только с твоего разрешения»;
// his «Давай сделаем этот разбор», 3259). The person's Telegram messages to an element's face are read from its Claude journals; what
// the old face DID after each one is read from its own tool calls (the projects commands, the builder, a reply) and named as desks by
// code; the new router (lib/instructions/element-v2/router.md) decides on the same message with the candidates the node's per-message
// search gives today (lib/agent-kit/memory/threads.cjs `match`, the element's own key, no model). 🔒 Nothing is executed or sent; the
// person's words stay in data/ (outside git). The store is today's: a matter born after a message may already be its candidate.
//   node scripts/router-replay.mjs --element kub97 [--since 2026-12-06] [--model sonnet] [--effort medium] [--zone Atlantic/Canary]
import { execFile } from 'node:child_process'
import { createRequire } from 'node:module'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const require = createRequire(import.meta.url)
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const one = (n, d = null) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d }
const EL = one('element')
const SINCE = Date.parse(one('since', new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10)))
const MODEL = one('model', 'sonnet')
const EFFORT = one('effort', 'medium')
const ZONE = one('zone', 'Atlantic/Canary')
const PROMPT = join(ROOT, 'lib', 'instructions', 'element-v2', 'router.md')
const SCHEMA = readFileSync(join(ROOT, 'lib', 'instructions', 'element-v2', 'router.schema.json'), 'utf8')
if (!EL) { console.error('give --element <id>'); process.exit(2) }
const DIR = join(ROOT, 'WEB4-ITEMS', 'user', EL)
const JOURNALS = join(homedir(), '.claude', 'projects', DIR.replace(/[/.]/g, '-'))
const CHANNEL = /<channel source="plugin:telegram:telegram"[^>]*?message_id="(\d+)"[^>]*?ts="([^"]+)"[^>]*>([\s\S]*?)<\/channel>/g

const textOf = (c) => (typeof c === 'string' ? c : Array.isArray(c) ? c.map((b) => (typeof b?.text === 'string' ? b.text : typeof b?.content === 'string' ? b.content : '')).join('\n') : '')

/** The face's journals → the person's messages, each with what the old face did until the next one. */
function messages() {
  const out = []
  for (const f of readdirSync(JOURNALS).filter((x) => x.endsWith('.jsonl'))) {
    const file = join(JOURNALS, f)
    if (statSync(file).mtimeMs < SINCE) continue
    const lines = readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l) } catch { return null } }).filter(Boolean)
    const head = textOf(lines.find((o) => o.type === 'user')?.message?.content).trimStart()
    if (head.startsWith('⟦node · matter-run') || head.startsWith('⟦node · build-run')) continue
    let cur = null
    const seen = new Set(out.map((m) => m.id))
    for (const o of lines) {
      const said = o.type === 'user' ? textOf(o.message?.content) : o.type === 'queue-operation' ? String(o.content ?? '') : ''
      for (const m of said.matchAll(CHANNEL)) {
        if (seen.has(m[1])) continue
        seen.add(m[1])
        cur = { id: m[1], ts: m[2], text: m[3].trim(), did: [], replies: [] }
        out.push(cur)
      }
      if (o.type === 'assistant' && cur) {
        for (const b of Array.isArray(o.message?.content) ? o.message.content : []) {
          if (b?.type !== 'tool_use') continue
          if (b.name === 'Bash') cur.did.push(String(b.input?.command ?? '').slice(0, 400))
          else if (/telegram__reply$/.test(b.name)) cur.replies.push(String(b.input?.text ?? '').slice(0, 300))
          else if (/telegram__/.test(b.name)) cur.did.push(b.name.replace(/^.*__/, 'telegram:'))
        }
      }
    }
  }
  return out.filter((m) => Date.parse(m.ts) >= SINCE).sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts))
}

/** What the old face did, as desks — read from its commands by code. */
function oldDesks(m) {
  const desks = new Set()
  const ids = new Set()
  for (const c of m.did) {
    const open = /projects -- reply\b[\s\S]*?--open\s+["']?([\w-]+)/.exec(c)
    if (open) { desks.add('matter'); ids.add(open[1]) }
    if (/projects -- propose\b/.test(c)) desks.add('new')
    if (/projects -- (ask|due)\b/.test(c)) desks.add('review')
    if (/projects -- build-told\b|npm run (hand|build)\b|builder/.test(c)) desks.add('build')
    const w = /projects -- (event|record|next|step|mark|state|quiet|near|check|add|brief|pull)\s+["']?([\w-]+)/.exec(c)
    if (w) { desks.add('matter'); if (!/^(\d|tg-)/.test(w[2])) ids.add(w[2]) }
    if (/npm run (remember|remind)\b/.test(c)) desks.add('memory')
  }
  if (!desks.size && m.replies.length) desks.add(m.replies.some((r) => r.trim().endsWith('?')) ? 'ask' : 'answer')
  return { desks: [...desks].sort(), ids: [...ids] }
}

const timeNow = (ts) => {
  const d = new Date(ts)
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'long', hour12: false }).formatToParts(d).map((x) => [x.type, x.value]))
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}, ${p.weekday}`
}

async function decide(input) {
  const t0 = Date.now()
  try {
    const asked = run('claude', ['-p', '--model', MODEL, '--effort', EFFORT, '--system-prompt-file', PROMPT, '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--output-format', 'json', '--json-schema', SCHEMA], { cwd: EMPTY, maxBuffer: 8 * 1024 * 1024, timeout: 300_000 })
    asked.child.stdin.end(input) // never among the arguments: a command line is read by every process of the computer
    const { stdout } = await asked
    const out = JSON.parse(stdout)
    const u = out.usage ?? {}
    return { decision: out.structured_output ?? null, start: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0), out: u.output_tokens ?? 0, ms: Date.now() - t0 }
  } catch (e) { return { decision: null, err: String(e?.message ?? e).slice(0, 300), ms: Date.now() - t0 } }
}

const EMPTY = mkdtempSync(join(tmpdir(), 'router-replay-'))
const threads = require(join(ROOT, 'lib', 'agent-kit', 'memory', 'threads.cjs'))
const list = messages()
console.log(`${list.length} messages of the person since ${new Date(SINCE).toISOString().slice(0, 10)} · ${MODEL} ${EFFORT}`)
if (args.includes('--dry')) {
  for (const m of list) console.log(`${m.ts.slice(5, 16)} old ${JSON.stringify(oldDesks(m).desks)} · ${m.did.length} cmds · «${m.text.slice(0, 70).replace(/\s+/g, ' ')}»`)
  process.exit(0)
}
const rows = []
let prev = null
for (const m of list) {
  let named = []
  try { named = (await threads.match(EL, m.text, { root: ROOT, dir: DIR, now: Date.parse(m.ts) }))?.verdict?.named ?? [] } catch { named = [] }
  const recent = prev ? [`person: ${prev.text.slice(0, 200)}`, ...(prev.replies.length ? [`HQ: ${prev.replies.at(-1).slice(0, 200)}`] : [])] : []
  const input = [
    `Message: «${m.text}»`,
    `Time now: ${timeNow(m.ts)}`,
    'Last lines of this chat:', ...(recent.length ? recent.map((l) => `- ${l}`) : ['- (none)']),
    'Candidate matters:', ...(named.length ? named.map((c) => `- ${c.id} · ${c.place ? `${c.place} › ` : ''}«${c.title}»`) : ['- (none)']),
  ].join('\n')
  const r = await decide(input)
  const old = oldDesks(m)
  const now = (r.decision?.parts ?? []).map((p) => p.desk).sort()
  const agree = JSON.stringify([...new Set(now)].sort()) === JSON.stringify(old.desks.filter((d) => d !== 'memory'))
  rows.push({ id: m.id, ts: m.ts, text: m.text, candidates: named.map((c) => ({ id: c.id, title: c.title })), old, did: m.did, replies: m.replies, router: r.decision, sure: r.decision?.sure ?? null, agree, start: r.start, out: r.out, ms: r.ms, err: r.err })
  console.log(`${agree ? '=' : '≠'} ${m.ts.slice(5, 16)} old ${JSON.stringify(old.desks)} · new ${JSON.stringify(now)}${r.decision?.sure === false ? ' ?' : ''} · ${(r.ms / 1000).toFixed(1)}s · «${m.text.slice(0, 60).replace(/\s+/g, ' ')}»`)
  prev = m
}
const dir = join(ROOT, 'data', 'node', 'router-bench')
mkdirSync(dir, { recursive: true })
const file = join(dir, `replay-${EL}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
writeFileSync(file, `${JSON.stringify({ element: EL, since: new Date(SINCE).toISOString(), model: MODEL, effort: EFFORT, rows }, null, 2)}\n`)
console.log(`===ROUTER_REPLAY=== ${rows.filter((r) => r.agree).length}/${rows.length} agree with the old face · unsure ${rows.filter((r) => r.sure === false).length} · ${file}`)
