// npm run template -- <command> …
//
// Release the node's element templates and roll their files out to the elements — from the core (federal step 621-2, 2026-10-30). Until
// this step the federal agent did it from its own folder, with working clones and shell scripts; the owner: «проекты должны начать
// развивать себя сами и как минимум качество разработки должны быть как щас». The main agent's skill `release-template` says when.
//
//   clone <custom|native> [--install]   a working clone of the template in data/workshop/<repo> (outside the core's git), on main;
//                                       --install also runs npm ci (a release runs the template's whole prebuild, which needs it)
//   status <custom|native>              the workshop against the core's pin: branch, HEAD, the pinned tag, uncommitted files
//   take <custom|native> <tool id> [--dry]
//        a tool of the core, or its newer version, into the workshop clone by the elements' own way (`lib/parts/take.mjs`: a copy whose body
//        was changed is a fork and is refused), then the clone's two maps are built again; the commit is yours. A clone holds no element key,
//        so its own `npm run tool:take` cannot ask the core.
//   release <custom|native> <vX.Y.Z> [--message "…"] [--dry]
//        every prebuild guard of the template one by one, after git add (guards read the index), then an annotated tag and main + tag
//        to GitHub with the node's token. An existing tag is never moved: a broken release gets the next patch.
//   pin <custom|native> <vX.Y.Z> [--dry]
//        the core's pin (WEB4-ITEMS-REGISTRY/item-template.json | native-template.json): the working file and one commit of that file
//        alone, through a separate index — someone's staged work and the node's state never ride along.
//   rollout <custom|native> <vX.Y.Z> --since <the tag the elements were rolled from> [<path…>] [--elements a,b] [--skip a,b]
//           [--with-own-commits a,b] [--remove <path,…>] [--message "…"] [--dry]
//        every element of that kind that is not born here takes what changed between the two tags (or the paths alone) IN ITS CLONE in the workshop,
//        is proven there whole and goes out through the lock with its next patch tag and its pin (scripts/template-workshop.mjs says how). The live
//        folder is not touched: npm run services:install -- --only <id>. --dry leaves the proven commit in the clone, the next run lets it out.
//        --with-own-commits: a named element whose clone holds commits after its pin besides the template's; never a default.
//   offer <custom|native> <element id> [--note "<what else the core asks of this element>"] [--dry]
//        859: a BORN element of that template takes the pinned tag ITSELF — the core never writes into a born element (its code is its
//        agent's). The core names the tag it last took (registry `templateTaken`, else `born.version`), the pinned tag and how many paths
//        changed between them, and wakes its agent with the task: fetch the tag, merge those paths with git merge-file (base = the last
//        taken tag; its own commits stay, a conflict is its own), run its prebuild, commit, report by reply-core; no deploy.
//   taken <custom|native> <element id> <vX.Y.Z>
//        after its report: the registry's `templateTaken` of that element — the working line and one commit of HEAD's file.
//
// Rights: a push needs the node's GitHub token (data/node/github/.env, GITHUB_TOKEN) with write access to the template's and the
// elements' repositories — the owner's node has it; elsewhere the push stops at the dry push with ===TEMPLATE_NO_RIGHT=== (the right of
// a key is proven only by a push). The token is never printed.
import { execFileSync, execSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { stepLines } from '../lib/deploy/prebuild-list.mjs'
import { longLines } from './check-ps1.mjs'
import { doTake, planTake } from '../lib/parts/take.mjs'

const ROOT = resolve(import.meta.dirname, '..')
const [cmd, kind, ...rest] = process.argv.slice(2)
const flag = (name) => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] : null }
const has = (name) => rest.includes(name)
const positional = rest.filter((a, i) => !a.startsWith('--') && !(i > 0 && rest[i - 1].startsWith('--') && !['--dry', '--install'].includes(rest[i - 1])))
const DRY = has('--dry')
const KINDS = { custom: 'item-template.json', native: 'native-template.json' }

const fail = (code, msg) => { console.log(`===TEMPLATE_${code}=== ${msg}`); process.exit(1) }
const readJson = (file, fallback) => { try { return JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, '')) } catch { return fallback } }
const git = (dir, argv, env) => execFileSync('git', ['-C', dir, ...argv], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true, env: env ? { ...process.env, ...env } : process.env }).trim()
const gitOk = (dir, argv) => { try { return git(dir, argv) } catch { return null } }
// A file's bytes as git keeps them — never trimmed (git() trims command output, which would eat a file's edges).
const gitFile = (dir, rev, path) => execFileSync('git', ['-C', dir, 'show', `${rev}:${path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true })
// TEMPLATE_GITHUB_TOKEN — a key for ONE run, only at the owner's word (2026-11-16 «fractera git is here»: his gh key of the Fractera
// account, when the node's saved token is another account's); never kept, never the default.
const token = () => { const once = process.env.TEMPLATE_GITHUB_TOKEN?.trim(); if (once) return once; try { return tokenLine() } catch { return '' } }
const tokenLine = () => (readFileSync(join(ROOT, 'data', 'node', 'github', '.env'), 'utf8').split(/\r?\n/).find((l) => l.startsWith('GITHUB_TOKEN=')) ?? '').slice('GITHUB_TOKEN='.length).trim()
const mask = (text, t) => (t ? String(text).split(t).join('***') : String(text))
const authUrl = (repo, t) => repo.replace(/^https:\/\/(?:[^@/]+@)?github\.com\//, `https://x-access-token:${t}@github.com/`)
const nextPatch = (v) => { const m = /^v(\d+)\.(\d+)\.(\d+)$/.exec(v); return m ? `v${m[1]}.${m[2]}.${Number(m[3]) + 1}` : null }

if (!cmd || !KINDS[kind]) fail('USAGE', 'npm run template -- clone|status|take|release|pin|rollout|offer|taken <custom|native> …')
const pinFile = join(ROOT, 'WEB4-ITEMS-REGISTRY', KINDS[kind])
const pin = readJson(pinFile, null)
// 915-4: retired templates whose live elements take the custom template by `offer` (the history is shared) — the name → its repository.
// 962: one map, kept in lib/web4-items/template-lag.cjs (the cards of born elements behind their template read it too)
const { RETIRED_INTO_CUSTOM, byHand } = createRequire(import.meta.url)('../lib/web4-items/template-lag.cjs')
const { isOwnTreeAt, versionFor } = createRequire(import.meta.url)('../lib/web4-items/element-tree.cjs')
const { itemDirAt } = createRequire(import.meta.url)('../lib/web4-items/paths.cjs')
const planGate = createRequire(import.meta.url)('../lib/main-agent/plan-gate.cjs')
if (!pin) fail('FAIL', `no pin file ${pinFile}`)
const shop = join(ROOT, 'data', 'workshop', pin.from)

// The right of a key is proven only by a push: a dry push of main with the node's token. Nothing is written, so the lock on the way out (1036-2:
// proofs first) does not stand before it; the push itself goes through the lock.
function canPush(dir, repo) {
  const t = token()
  if (!t) fail('NO_RIGHT', 'no GITHUB_TOKEN in data/node/github/.env')
  const url = authUrl(repo, t)
  try { git(dir, ['-c', 'credential.helper=', 'push', '--dry-run', '--no-verify', '-q', url, 'HEAD:refs/heads/main']) } catch (e) { fail('NO_RIGHT', mask(e.stderr || e.message, t).trim().split('\n').pop()) }
  return [url, t]
}

// Push main + a tag; the right was proven before the tag was made (release). A refused push takes back the local tag GitHub never got:
// the next run must not stop on «tag exists» (✗ 2026-12-11, custom v0.3.288: a 403 left the tag in the workshop for the owner's press).
function push(dir, repo, tag) {
  const [url, t] = canPush(dir, repo)
  try { git(dir, ['-c', 'credential.helper=', 'push', '-q', url, 'HEAD:refs/heads/main', `refs/tags/${tag}`]) } catch (e) {
    if (gitOk(ROOT, ['-c', 'credential.helper=', 'ls-remote', '--tags', url, `refs/tags/${tag}`]) === '') gitOk(dir, ['tag', '-d', tag])
    fail('PUSH_FAIL', mask(e.stderr || e.message, t).trim().split('\n').pop())
  }
  const remote = mask(git(ROOT, ['-c', 'credential.helper=', 'ls-remote', url, `refs/tags/${tag}^{}`, 'refs/heads/main']), t)
  const tagCommit = (remote.split('\n').find((l) => l.endsWith(`${tag}^{}`)) ?? '').split(/\s+/)[0]
  if (tagCommit !== git(dir, ['rev-parse', 'HEAD'])) fail('PUSH_FAIL', `tag ${tag} on GitHub is not HEAD`)
}

// Commit ONE file of the core through a separate index: HEAD's tree plus this blob — nothing else staged rides along.
function commitOne(rel, content, message) {
  return commitFiles([[rel, content]], message)
}

/** 915-3: several files of the core in one commit through a separate index — someone's staged work and the node's state never ride along. */
function commitFiles(files, message) {
  if (gitOk(ROOT, ['symbolic-ref', 'HEAD']) !== 'refs/heads/main') fail('FAIL', 'the core is not on main')
  const blobs = files.map(([rel, content]) => [rel, execFileSync('git', ['-C', ROOT, 'hash-object', '-w', '--stdin', '--path', rel], { input: content, encoding: 'utf8', windowsHide: true }).trim()])
  const tmp = mkdtempSync(join(tmpdir(), 'pin-'))
  const env = { GIT_INDEX_FILE: join(tmp, 'index') }
  git(ROOT, ['read-tree', 'HEAD'], env)
  for (const [rel, blob] of blobs) git(ROOT, ['update-index', '--cacheinfo', `100644,${blob},${rel}`], env)
  const tree = git(ROOT, ['write-tree'], env)
  rmSync(tmp, { recursive: true, force: true })
  const head = git(ROOT, ['rev-parse', 'HEAD'])
  const commit = git(ROOT, ['commit-tree', tree, '-p', head, '-m', message])
  git(ROOT, ['update-ref', 'refs/heads/main', commit, head])
  for (const [rel, blob] of blobs) git(ROOT, ['update-index', '--cacheinfo', `100644,${blob},${rel}`]) // the shared index follows HEAD for these paths only
  return commit
}

function runGuards(dir, names, env) {
  for (const g of names) {
    console.log(`  … ${g}`)
    try { execSync(g, { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true, shell: true, encoding: 'utf8', env: env ? { ...process.env, ...env } : process.env }) } catch (e) {
      const tail = String(e.stdout || '') + String(e.stderr || '')
      return `${g}: ${tail.trim().split('\n').slice(-3).join(' | ').slice(0, 300)}`
    }
  }
  return null
}

if (cmd === 'clone') {
  if (!existsSync(join(shop, '.git'))) {
    mkdirSync(join(ROOT, 'data', 'workshop'), { recursive: true })
    execFileSync('git', ['clone', '--quiet', pin.repo, shop], { stdio: 'inherit', windowsHide: true })
  } else git(shop, ['fetch', '--quiet', '--tags', 'origin'])
  execFileSync(process.execPath, [join(ROOT, 'scripts', 'workshop-lock.mjs')], { stdio: 'inherit', windowsHide: true }) // 1036-2: nothing leaves it unproven
  if (has('--install')) execSync('npm ci --no-audit --no-fund', { cwd: shop, stdio: 'inherit', windowsHide: true, shell: true })
  console.log(`===TEMPLATE_CLONED=== ${kind} ${shop} at ${git(shop, ['describe', '--tags', '--always'])} (pin ${pin.version})`)
  process.exit(0)
}

if (!existsSync(join(shop, '.git')) && cmd !== 'pin') fail('NO_WORKSHOP', `no working clone — npm run template -- clone ${kind}`)

if (cmd === 'status') {
  const branch = git(shop, ['rev-parse', '--abbrev-ref', 'HEAD'])
  const dirty = git(shop, ['status', '--porcelain']).split('\n').filter(Boolean)
  const pinned = gitOk(shop, ['rev-parse', `${pin.version}^{commit}`])
  const ahead = pinned ? git(shop, ['rev-list', '--count', `${pin.version}..HEAD`]) : '?'
  console.log(`${kind}: ${shop}\n  branch ${branch} · HEAD ${git(shop, ['describe', '--tags', '--always'])} · pin ${pin.version} · commits after the pin: ${ahead}`)
  console.log(`  uncommitted: ${dirty.length ? dirty.join(', ') : 'none'} · node_modules: ${existsSync(join(shop, 'node_modules')) ? 'yes' : 'no (clone --install)'}`)
  process.exit(0)
}

if (cmd === 'take') {
  const [tool] = positional
  if (!tool) fail('USAGE', 'take <custom|native> <tool id> [--dry] — the ids: npm run parts -- <words>')
  const had = (readJson(join(shop, 'lib', 'parts', 'PARTS.json'), { parts: [] }).parts ?? []).some((p) => (p.source?.tool ?? p.id) === tool)
  const plan = planTake({ source: ROOT, from: 'core', receiver: shop, tool, update: had })
  if (!plan.ok) fail('TAKE_REFUSED', plan.refused.join(' | '))
  if (!plan.copies.length) { console.log(`===TEMPLATE_TAKEN=== ${kind}: nothing to take — ${plan.skipped.map((x) => x.id ?? x).join(', ') || tool} is already here at this version`); process.exit(0) }
  const said = plan.copies.map((c) => `${c.id} ${c.version}`).join(', ')
  if (DRY) { console.log(`===TEMPLATE_DRY=== ${kind} would take ${said}`); process.exit(0) }
  const written = doTake({ source: ROOT, from: 'core', receiver: shop, plan })
  git(shop, ['add', '--', ...new Set(written.map((f) => f.replace(/^- /, '')))]) // the maps read the index
  for (const map of ['build:tools-map', 'build:parts-map']) execSync(`npm run -s ${map}`, { cwd: shop, stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true, shell: true })
  console.log(`===TEMPLATE_TAKEN=== ${kind} took ${said}\n${written.map((f) => `  ${f}`).join('\n')}\n  the maps are built again; look at git diff in ${shop} and commit`)
  process.exit(0)
}

if (cmd === 'release') {
  const version = positional[0]
  if (!/^v\d+\.\d+\.\d+$/.test(version ?? '')) fail('USAGE', 'release <custom|native> <vX.Y.Z> --message "…" --ru "…" [--dry]')
  // 962-6: a release speaks twice — its subject in English for the agents and GitHub, one line for the person who reads «Готова версия».
  // ✗ 2026-12-26: English subjects cut in the middle of a word stood in every person's card; then a Russian subject stood on GitHub.
  const forAgents = flag('--message') ?? '', forPerson = flag('--ru') ?? ''
  if (!forAgents || /[а-яё]/i.test(forAgents.replace(/«[^»]*»/g, ''))) fail('USAGE', '--message "<what changed>" — in English, the person\'s words only inside «…»')
  if (!/[а-яё]/i.test(forPerson) || forPerson.length > 160) fail('USAGE', `--ru "<what the person gets by this release>" — one Russian line of at most 160 characters (now ${forPerson.length}): the card «Готова версия» shows it`)
  if (git(shop, ['rev-parse', '--abbrev-ref', 'HEAD']) !== 'main') fail('FAIL', 'the workshop is not on main')
  // Content against HEAD after git add — not `git status`: under core.autocrlf a file rewritten with the same text but other line
  // endings shows «M» while nothing changed (measured on lib/aio/llms-extra.generated.json, 621-3).
  const uncommitted = () => { git(shop, ['add', '-A']); return git(shop, ['diff', '--cached', '--name-only', 'HEAD']).split('\n').filter(Boolean) }
  const dirty = uncommitted()
  if (dirty.length) fail('FAIL', `commit or drop first: ${dirty.join(', ')}`)
  if (gitOk(shop, ['rev-parse', '-q', '--verify', `refs/tags/${version}`])) fail('FAIL', `tag ${version} exists — a tag is never moved; take the next patch`)
  if (gitOk(shop, ['ls-remote', '--tags', 'origin', `refs/tags/${version}`])) fail('FAIL', `tag ${version} is on GitHub already`)
  // 950-7: the right before the prebuild and the tag — a refusal costs no prebuild and leaves no tag behind.
  if (!DRY) canPush(shop, pin.repo)
  git(shop, ['fetch', '--quiet', 'origin', 'main'])
  if (gitOk(shop, ['merge-base', '--is-ancestor', 'origin/main', 'HEAD']) === null) fail('FAIL', 'GitHub main has commits this clone does not — pull first')
  if (!existsSync(join(shop, 'node_modules'))) fail('FAIL', `no node_modules — npm run template -- clone ${kind} --install (a release runs the whole prebuild)`)
  const { scripts } = readJson(join(shop, 'package.json'), {}), long = longLines(scripts)
  if (long.length) fail('FAIL', `a command longer than Windows takes (8191 characters): ${long.map((x) => `${x.name}, ${x.length}`).join('; ')}`)
  const guards = await stepLines(shop, scripts?.prebuild)
  console.log(`release ${kind} ${version}: ${guards.length} prebuild guard(s), one by one`)
  const broke = runGuards(shop, guards)
  if (broke) fail('FAIL', `guard ${broke}`)
  // 950-7: the starting tree's snapshot is made from the very commit that gets the tag — a moved file left in it is a TREE_DEBT in
  // every element that takes the release (✗ custom v0.3.288: four tg/_components files moved in 950-3, root's agent found the debt).
  // A snapshot committed under this tag's own name keeps that name — ✗ 2026-12-23, custom v0.3.329: «v0.3.329» was written again as «after v0.3.328»,
  // one line, and the release stopped on the owner's press with every guard green.
  const treeLabel = readJson(join(shop, '.claude', 'skills', 'build-skills', 'skills', 'use-element-tree', 'tree-manifest.json'), {}).after === version ? [version] : []
  if (existsSync(join(shop, 'scripts', 'tree-manifest.mjs'))) execFileSync(process.execPath, ['scripts/tree-manifest.mjs', ...treeLabel], { cwd: shop, stdio: 'ignore', windowsHide: true })
  // A generating step of prebuild (a tree snapshot, a map) that changed a file means the commit is stale: the tag would not be what was checked.
  const after = uncommitted()
  if (after.length) fail('FAIL', `prebuild changed files — commit them and release again: ${after.join(', ')}`)
  // 921-2: the prebuild's tests once more with every process's clock 3 days ahead — a test that fixes a date against the real clock
  // passes on the release day and fails later on every server (✗ 2026-12-07: custom v0.3.269, next.test #4 «2026-12-07 10:00»).
  const shiftFile = join(ROOT, 'scripts', 'clock-shift.mjs').replace(/\\/g, '/')
  const tests = guards.filter((g) => /\.test\.mjs\b|test-zones/.test(g))
  console.log(`release ${kind} ${version}: ${tests.length} test(s) again with the clock 3 days ahead`)
  const late = runGuards(shop, tests, { SHIFT_DAYS: '3', NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''} --import "${shiftFile}"`.trim() })
  if (late) fail('FAIL', `with the clock 3 days ahead — a test depends on the day it runs: ${late}`)
  // 1032 (fractera.ai, 2026-12-28): and in other time zones — a test that knows this machine's clock stops the release here, never a server.
  // What the dry run proved of this very commit holds for the release.
  const zones = (...a) => spawnSync(process.execPath, [join(ROOT, 'scripts', 'proofs-by-zone.mjs'), ...a], { cwd: shop, stdio: a.length > 1 ? 'ignore' : 'inherit', windowsHide: true }).status
  if (zones('--proven', 'HEAD') !== 0 && zones(shop) !== 0) fail('FAIL', 'a test is red in another time zone — its line stands above')
  if (DRY) {
    // the mark a release card asks for (`lib/node/person-run.cjs` undry): this version went dry to its end on this very commit
    writeFileSync(join(ROOT, 'data', 'workshop', `.dry-${kind}.json`), JSON.stringify({ version, head: git(shop, ['rev-parse', 'HEAD']), shop, at: new Date().toISOString() }) + '\n')
    console.log(`===TEMPLATE_DRY_OK=== ${kind} ${version}: every guard is green; nothing tagged or pushed`)
    process.exit(0)
  }
  git(shop, ['tag', '-a', version, '-m', `${version}: ${forAgents}`, '-m', `ru: ${forPerson}`])
  push(shop, pin.repo, version)
  console.log(`===TEMPLATE_RELEASED=== ${kind} ${version} ${git(shop, ['rev-parse', '--short', 'HEAD'])} — pin it: npm run template -- pin ${kind} ${version}`)
  process.exit(0)
}

if (cmd === 'pin') {
  const version = positional[0]
  if (!/^v\d+\.\d+\.\d+$/.test(version ?? '')) fail('USAGE', 'pin <custom|native> <vX.Y.Z> [--dry]')
  if (pin.version === version) { console.log(`===TEMPLATE_PINNED=== ${kind} already ${version}`); process.exit(0) }
  const rel = `WEB4-ITEMS-REGISTRY/${KINDS[kind]}`
  const headText = git(ROOT, ['show', `HEAD:${rel}`])
  // 1038-10: the pin says on which tree this version stands and keeps the last one of the old line for the elements that stand there (`versionFor`)
  const was = JSON.parse(headText), own = existsSync(join(shop, '.git')) && isOwnTreeAt((a) => gitOk(shop, a), version)
  const next = JSON.stringify({ ...was, version, ...(own ? { tree: 'own', before: was.tree === 'own' ? was.before : was.version } : {}) }, null, 2) + '\n'
  if (kind === 'native' && !gitOk(shop, ['rev-parse', '-q', '--verify', `${version}^{commit}`])) fail('NO_WORKSHOP', `the clone has no tag ${version}, and only it knows on which tree the version stands — npm run template -- clone native`)
  if (was.tree === 'own' && !own) fail('FAIL', `${version} stands on the old tree or is not in the workshop; the pin ${was.version} stands on the new one`)
  // 735 A1: a template whose newborn cannot take every «any» tool of the core is not pinned (the matrix test; no clone here — skipped).
  try { console.log(execFileSync(process.execPath, [join(ROOT, 'scripts', 'tools-protocol.test.mjs'), kind, version], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true }).trim()) } catch (e) {
    fail('PROTOCOL', `${String(e.stderr || '').trim().split('\n').slice(-4).join(' | ').slice(0, 600)} — fix the template (or the core's tool), release the next patch, pin that`)
  }
  if (DRY) { console.log(`===TEMPLATE_DRY_OK=== would pin ${kind} ${pin.version} → ${version}: one file (${rel}) in one commit`); process.exit(0) }
  // 915-3: an element the registry bears from this pin (`birth: "item-template"` — root) carries the same repo and version: one pin, the
  // registry's line follows it in the same commit (the guard check:microservices, rule birth-pin, holds them equal).
  const regRel = 'WEB4-ITEMS-REGISTRY/web4-items.json'
  const follow = (text) => {
    const j = JSON.parse(text.replace(/^\uFEFF/, ''))
    let n = 0
    for (const e of j.services ?? []) if (kind === 'custom' && e.birth === 'item-template') { e.version = version; e.repo = pin.repo; n++ }
    return n ? JSON.stringify(j, null, 2) + '\n' : null
  }
  const regHead = follow(git(ROOT, ['show', `HEAD:${regRel}`]))
  const regWork = follow(readFileSync(join(ROOT, regRel), 'utf8'))
  writeFileSync(pinFile, next)
  if (regWork) writeFileSync(join(ROOT, regRel), regWork)
  const commit = commitFiles([[rel, next], ...(regHead ? [[regRel, regHead]] : [])], `Pin the ${kind} element template at ${version} (npm run template -- pin)`)
  console.log(`===TEMPLATE_PINNED=== ${kind} ${pin.version} → ${version} in ${commit.slice(0, 7)} — push the core: git push origin main`)
  process.exit(0)
}

if (cmd === 'rollout') {
  const [version, ...paths] = positional
  if (!/^v\d+\.\d+\.\d+$/.test(version ?? '')) fail('USAGE', 'rollout <custom|native> <vX.Y.Z> --since <tag> [<path…>] [--elements a,b] [--skip a,b] [--with-own-commits a,b] [--remove a,b] [--message "…"] [--dry]')
  if (!gitOk(shop, ['rev-parse', `${version}^{commit}`])) fail('FAIL', `the workshop has no tag ${version} — npm run template -- clone ${kind}`)
  const registryRel = 'WEB4-ITEMS-REGISTRY/web4-items.json', registryDir = join(ROOT, 'WEB4-ITEMS-REGISTRY')
  // the working registry keeps the node's state; the commit is HEAD's registry with these versions alone
  const pinRows = (rows) => {
    const set = (text) => { const j = JSON.parse(text.replace(/^\uFEFF/, '')); for (const [id, , tag] of rows) { const e = j.services.find((x) => x.id === id); if (e) e.version = tag } return JSON.stringify(j, null, 2) + '\n' }
    writeFileSync(join(ROOT, registryRel), set(readFileSync(join(ROOT, registryRel), 'utf8')))
    return commitOne(registryRel, set(gitFile(ROOT, 'HEAD', registryRel)), `Pin ${rows.map(([id, , tag]) => `${id} ${tag}`).join(', ')} (npm run template -- rollout ${kind} ${version})`)
  }
  const { rolloutInWorkshop } = await import('./template-workshop.mjs')
  process.exit(await rolloutInWorkshop({
    root: ROOT, kind, version, own: isOwnTreeAt((a) => gitOk(shop, a), version), shop, paths, flag, has, dry: DRY, nextPatch, push, pin: pinRows, templates: Object.values(KINDS).map((f) => readJson(join(registryDir, f), {}).repo).filter(Boolean),
    services: readJson(join(ROOT, registryRel), { services: [] }).services ?? [],
  }))
}

// 859 (the fractera.ai server, 2026-11-24: «a born element cannot take the template update» — the Update button is only for preinstalled
// elements, the rollout leaves an element ahead of its pin alone). The element's own agent merges; the core only names what and why.
if (cmd === 'offer' || cmd === 'taken') {
  const registryRel = 'WEB4-ITEMS-REGISTRY/web4-items.json'
  const id = positional[0]
  const entry = (readJson(join(ROOT, registryRel), { services: [] }).services ?? []).find((x) => x.id === id)
  if (!entry) fail('FAIL', `no element «${id}» in the registry`)
  if (!entry.born) fail('FAIL', `${id} is not born on this node — a preinstalled element takes a template by its Update button or a rollout`)
  // 915-4 (Roma 3849): the root template is retired into the custom one — they share their history (the custom template grew from root,
  // merge-base root v1.7.30). A live element born from it takes the custom template by the same merge, its base fetched from the retired
  // repository: a path it never changed since its tag takes the custom file, a path it changed is merged three ways.
  const retired = kind === 'custom' && !entry.templateTaken ? RETIRED_INTO_CUSTOM[entry.born.from] : null
  if (entry.born.from !== pin.from && !retired) fail('FAIL', `${id} was born from ${entry.born.from}, not from the ${kind} template ${pin.from}`)
  if (cmd === 'taken') {
    const tag = positional[1]
    if (!/^v\d+\.\d+\.\d+$/.test(tag ?? '') || !gitOk(shop, ['rev-parse', `${tag}^{commit}`])) fail('USAGE', `taken ${kind} ${id} <a tag of the workshop>`)
    const setTaken = (text) => { const j = JSON.parse(text.replace(/^\uFEFF/, '')); const e = j.services.find((x) => x.id === id); if (e) e.templateTaken = { version: tag, at: new Date().toISOString() }; return JSON.stringify(j, null, 2) + '\n' }
    if (DRY) { console.log(`===TEMPLATE_DRY_OK=== ${id} would record ${tag}`); process.exit(0) }
    writeFileSync(join(ROOT, registryRel), setTaken(readFileSync(join(ROOT, registryRel), 'utf8')))
    const commit = commitOne(registryRel, setTaken(git(ROOT, ['show', `HEAD:${registryRel}`])), `${id} took the ${kind} template ${tag} (npm run template -- taken)`)
    planGate.endRelease(ROOT, id)
    console.log(`===TEMPLATE_TAKEN=== ${id} ${tag} recorded in ${commit.slice(0, 7)} — push the core: git push origin main`)
    process.exit(0)
  }
  const base = entry.templateTaken?.version ?? entry.born.version
  const target = versionFor(pin, itemDirAt(ROOT, id, entry.kind))
  if (!target) fail('FAIL', `${id} stands on another tree than the ${kind} template ${pin.version}, and there is no version for it: such a move is a work of its own, never an update`)
  if (!gitOk(shop, ['rev-parse', `${target}^{commit}`])) fail('FAIL', `the workshop has no tag ${target} — npm run template -- clone ${kind}`)
  // the retired template's tag comes into the workshop under its own name space, never as a tag of the custom template
  const baseRef = retired ? `refs/retired/${entry.born.from}/${base}` : base
  if (retired && !gitOk(shop, ['rev-parse', `${baseRef}^{commit}`])) {
    try { git(shop, ['fetch', '--quiet', '--no-tags', retired, `refs/tags/${base}:${baseRef}`]) } catch { /* said below */ }
  }
  if (!gitOk(shop, ['rev-parse', `${baseRef}^{commit}`])) fail('FAIL', `the workshop has no ${retired ? `tag ${base} of ${retired}` : `tag ${base}`} (the one ${id} took last)`)
  if (base === target) { console.log(`===TEMPLATE_OFFER_NONE=== ${id} already took ${target}`); process.exit(0) }
  const changed = git(shop, ['diff', '--name-only', baseRef, target]).split('\n').filter(Boolean)
  const subjects = git(shop, ['log', '--format=- %s', `${baseRef}..${target}`]).split('\n').filter(Boolean).slice(0, 12).map((l) => l.slice(0, 160))
  const text = [
    retired
      ? `Build process: you stand on the retired template ${entry.born.from} ${base}; Fractera retired it into the ${kind} template, which grew from it (core step 915, the owner's word: root is born from the standard custom template). Take the ${kind} template's pinned release ${target} into your folder — your own pages, data and commits stay; the core never writes into a born element, so this merge is yours.`
      : `Build process: take the ${kind} template's pinned release ${target} into your folder — you were born from it and last took ${base}; the core never writes into a born element, so this merge is yours (core step 859).`,
    `${changed.length} path(s) changed between them. What the releases bring:`,
    ...subjects,
    retired ? `The base is the retired template's tag: git fetch ${retired} tag ${base} --no-tags (you already have it if your origin is that repository); the files only the retired template had (its home first screen, its first-task door, its voice tool) leave unless you changed them — the ${kind} template's home is its own first screen.` : '',
    `How: git fetch ${pin.repo}${retired ? '' : ` tag ${base}`} tag ${target} --no-tags; then for every path of \`git diff --name-only ${base} ${target}\`: a path you never changed since ${base} — take the template's file; a path you changed — git merge-file (yours, base = ${base}, theirs = ${target}); a new file — add it; a deleted one — delete it unless you use it. Your own commits and your own work stay; resolve a conflict in your favour where it is your product, in the template's where it is the node's machinery, and name each one.`,
    // ✗ 2026-11-25 fractera.ai (its agent, «for-mac-quiz-visibility» §1): a template carrying the quiz tree (852) reached the marketplace,
    // but its tree stayed as text in current-step.md and quiz.json had no `tree` — the Pult and the bots saw no quiz. A changed skill asks
    // the element to bring its own data to the skill's form in the same merge.
    `A changed skill applies to your data now: read each skill this release changes; if it changes the form of your data (the product quiz's \`tree\` in development-docs/product/quiz.json is one), bring your existing data to that form in the same work — e.g. a quiz tree kept elsewhere moves into quiz.json \`tree\` with its numbers and marks as they are, then \`npm run quiz:tree\` must pass — and commit it separately «Bring <what> to the form of <skill>».`,
    // 1036-1: an element with code of its own takes the guard of two places together with the lines it already had. Git tells the old ones from the
    // new ones, so the merge is committed first; without this line its agent mends by hand what is lawfully its old debt.
    gitOk(shop, ['cat-file', '-e', `${baseRef}:scripts/check-two-places.mjs`]) === null && gitOk(shop, ['cat-file', '-e', `${target}:scripts/check-two-places.mjs`]) !== null
      ? 'The guard check:two-places comes to you with this release. Commit the merge first; then ONCE `npm run check:two-places -- --adopt` takes in the lines your own code had before the guard (scripts/two-places-own.json), commit that file, and only then run the whole prebuild. A line written since then is mended, never taken in.' : '',
    flag('--note') ? `The core asks of you in the same work: ${flag('--note')}` : '',
    `Then run your prebuild (RC=0), commit in English «Take the ${kind} template ${target}», do NOT deploy.${retired ? ` After your report the core records it (npm run template -- taken ${kind} ${id} ${target}) and your born origin stays ${entry.born.from} ${base}.` : ''} Report with npm run reply-core in at most 6 lines: the commit hash, the prebuild result, the conflicts and how you resolved them.`,
  ].filter(Boolean).join('\n')
  if (DRY) { console.log(text); console.log(`===TEMPLATE_DRY_OK=== offer ${id}: ${base} → ${target}, ${changed.length} path(s); nobody woken`); process.exit(0) }
  // 999: a release's own files were agreed with the release — the element's lock opens for them alone, until `taken` (or 6 hours)
  planGate.openForRelease(ROOT, id, `take the ${kind} template ${target}`)
  try {
    const out = execFileSync(process.execPath, [join(ROOT, 'scripts', 'main-agent-cli.mjs'), 'task', id, text], { cwd: ROOT, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
    console.log(out.trim().split('\n').pop())
  } catch (e) { fail('FAIL', `the task did not reach ${id}: ${String(e.stdout || e.message).trim().split('\n').pop()}`) }
  byHand(ROOT, { id, base, target, kind })
  console.log(`===TEMPLATE_OFFERED=== ${id}: ${base} → ${target}, ${changed.length} path(s); after its report: npm run template -- taken ${kind} ${id} ${target}`)
  process.exit(0)
}

fail('USAGE', 'npm run template -- clone|status|take|release|pin|rollout|offer|taken <custom|native> …')
