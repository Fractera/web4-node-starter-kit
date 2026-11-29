// THE UPDATE ON A REAL SERVER (node step 873-4; Roma 2026-11-29, Telegram 2121: «чтобы я в любой момент мог сделать обновление без
// безопасно», 2176: «всегда остается вероятность того что сервер в чем-то будет не совпадать с твоей версии а для меня это критично»).
// GitHub's Linux runner is made into a Fractera server by the START version's own scripts — prepare, launch, install, start: the wall,
// nginx, ufw, pm2 under systemd — then the target's updater is started as the door starts it, with planned breaks. After each break the
// node must be exactly as before; after a good update new and checked. Plan and scenarios: development-steps/new-steps/873/873-4.md.
// 🔒 ONLY on GitHub's Linux, from `node-update.test.mjs`, on a branch `new-step-<N>-real-<a|b|c>`: it deletes the runner's toolchains,
// makes users, writes /etc/gitconfig, turns the firewall on — never on a person's machine (it refuses without GITHUB_ACTIONS).
// 🔒 The fork is never touched: its git content is a bare mirror that the system git config sends the fork's real address to
// (`insteadOf`) — the node's origin is the real address, check-origin asks GitHub about the real fork, every fetch reads the mirror, and
// the mirror's `main` is moved to each target. Root's public repository is mirrored the same way, with three tags of its own.
import { spawn, spawnSync } from 'node:child_process'
import { appendFileSync, copyFileSync, mkdirSync, openSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..')
const SCEN = /^new-step-\d+-real-([a-z])$/.exec(process.env.GITHUB_REF_NAME ?? '')?.[1]
const STARTS = { a: 'e15d95b6', b: 'e15d95b6', c: '948b0f8a' }
if (process.env.GITHUB_ACTIONS !== 'true' || process.platform !== 'linux' || !STARTS[SCEN]) {
  console.error('node-update-real.test.mjs runs only on GitHub\'s Linux runner, on a branch new-step-<N>-real-<a|b|c> — it remakes the machine')
  process.exit(2)
}
const START = STARTS[SCEN]
const T0 = Date.now()
const USER = 'fractera'
const FOLDER = 'web4-node-starter-kit'
const NODE = `/home/${USER}/${FOLDER}`
const SLUG = process.env.GITHUB_REPOSITORY
const FORK = `https://github.com/${SLUG}.git`
const SRV = '/srv/proof'
const MIRROR = `${SRV}/github.com/${SLUG}.git`
const ROOT_URL = 'https://github.com/Fractera/fractera-root-starter.git'
const ROOT_MIRROR = `${SRV}/github.com/Fractera/fractera-root-starter.git`
const WORK = `${SRV}/work`
const ROOT_WORK = `${SRV}/root-work`
const KIT = `${SRV}/kit`
const LAUNCH = '/root/.fractera'
const REG = 'WEB4-ITEMS-REGISTRY/web4-items.json'
const STATE = `${NODE}/data/node/node-update.json`
const ID = ['-c', 'user.name=Proof 873-4', '-c', 'user.email=proof@fractera.invalid']

// ── the shell ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const q = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`
const clock = () => { const s = Math.round((Date.now() - T0) / 1000); return `${String(Math.floor(s / 60)).padStart(3)}:${String(s % 60).padStart(2, '0')}` }
const say = (...a) => console.log(`[${clock()}]`, ...a)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
function sh(cmd, { ok = false, input } = {}) {
  const r = spawnSync('bash', ['-c', cmd], { encoding: 'utf8', input, maxBuffer: 512 * 1024 * 1024 })
  if (!ok && r.status !== 0) throw new Error(`«${cmd.slice(0, 240)}» → ${r.status}\n${(r.stdout ?? '').slice(-2000)}\n${(r.stderr ?? '').slice(-2000)}`)
  return r
}
const out = (cmd, o) => (sh(cmd, o).stdout ?? '').trim()
const root = (cmd, o) => sh(`sudo -n bash -c ${q(cmd)}`, o)
const rootOut = (cmd, o) => (root(cmd, o).stdout ?? '').trim()
const asNode = (cmd, o) => root(`runuser -l ${USER} -c ${q(cmd)}`, o)
const read = (p) => { const r = root(`cat ${q(p)} 2>/dev/null`, { ok: true }); return r.status === 0 ? r.stdout : null }
const readJson = (p) => { try { return JSON.parse(read(p)) } catch { return null } }
const exists = (p) => root(`test -e ${q(p)}`, { ok: true }).status === 0
const sha = (s) => (s == null ? null : createHash('sha256').update(s).digest('hex').slice(0, 16))
const nodeGit = (dir, args) => { const r = root(`git -c safe.directory='*' -C ${q(dir)} ${args}`, { ok: true }); return r.status === 0 ? r.stdout.trim() : null }
const results = []
const report = (o) => { results.push(o); console.log(`===REAL=== ${JSON.stringify(o)}`) }
const freeMb = () => Number(out("df -Pm / | awk 'NR==2 {print $4}'"))

// ── 0. what the runner gives, and room on its disk ──────────────────────────────────────────────────────────────────────────────
function runner() {
  report({
    phase: 'runner', scenario: SCEN, start: START, cores: out('nproc'), memMb: out("free -m | awk '/Mem:/ {print $2}'"),
    swapMb: out("free -m | awk '/Swap:/ {print $2}'"), freeMb: freeMb(), systemd: out('systemctl is-system-running', { ok: true }),
    os: out('. /etc/os-release && echo "$PRETTY_NAME"'), kernel: out('uname -r'), node: out('which -a node | tr "\\n" " "', { ok: true }),
    git: out('git --version'), sudo: sh('sudo -n true', { ok: true }).status === 0,
  })
  const before = freeMb()
  const t = Date.now()
  // a runner's own toolchains (never a server's step) and the image's Node — a fresh VPS has none; this process runs from the tool cache
  root('rm -rf /usr/local/lib/android /usr/share/dotnet /opt/ghc /usr/local/.ghcup /opt/hostedtoolcache/CodeQL /usr/local/share/boost /usr/share/swift /usr/local/share/powershell /usr/local/lib/node_modules; rm -f /usr/local/bin/node /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack; true')
  report({ phase: 'room', freedMb: freeMb() - before, freeMb: freeMb(), seconds: Math.round((Date.now() - t) / 1000) })
}

// ── 1. the fork's and root's mirrors — before /etc/gitconfig sends the real addresses to them ──────────────────────────────────────
let TARGET = null
let GITCONFIG = null
// 873-4 B1 (run 46311911055): a node older than 1947f4d7 restores its system part (CLAUDE.md, the soul, skills, the guards) from
// `origin/main` at every session the bridge starts — after an update that returned, that is the NEXT release. Its own old code does it, before
// and after any update; from 1947f4d7 the node takes the release its code is on. For such a START those paths are named, not failed.
let START_RESTORES_FROM_FORK = false
const SYSTEM_PART = /^(CLAUDE\.md|lib\/agent-kit\/soul\.md|\.claude\/skills\/|\.claude\/settings\.json|\.claude\/hooks\/|scripts\/system-part\.mjs|lib\/agent-kit\/system-part\.cjs)/
const caseNotes = []
function mirrors() {
  sh(`git -C ${q(REPO)} fetch --quiet --unshallow origin || git -C ${q(REPO)} fetch --quiet origin`)
  TARGET = out(`git -C ${q(REPO)} rev-parse HEAD`)
  for (const c of [START, 'd93112fe']) sh(`git -C ${q(REPO)} cat-file -e ${c}^{commit}`)
  START_RESTORES_FROM_FORK = !sh(`git -C ${q(REPO)} show ${START}:lib/agent-kit/system-part.cjs`, { ok: true }).stdout.includes('releaseRef')
  root(`mkdir -p ${SRV}/github.com && chown -R ${q(out('id -un'))} ${SRV} && chmod 0755 ${SRV}`)
  // its HEAD names `main`, as GitHub's does — a bare init names `master`, and a clone of it checks nothing out (run 46310694997)
  sh(`mkdir -p ${q(dirname(MIRROR))} && git init -q --bare --initial-branch=main ${q(MIRROR)}`)
  sh(`git -C ${q(REPO)} push -q ${q(MIRROR)} ${START}:refs/heads/main`)
  sh(`git clone -q --no-local ${q(REPO)} ${q(WORK)} && git -C ${q(WORK)} remote add mirror ${q(MIRROR)}`)
  if (SCEN === 'a') {
    sh(`mkdir -p ${q(dirname(ROOT_MIRROR))} && git clone -q --bare ${ROOT_URL} ${q(ROOT_MIRROR)} && git clone -q ${q(ROOT_MIRROR)} ${q(ROOT_WORK)}`)
    const tag = (name, change) => {
      sh(`git -C ${q(ROOT_WORK)} checkout -q --detach v3.0.70`)
      change(ROOT_WORK)
      sh(`git -C ${q(ROOT_WORK)} add -A && git ${ID.map(q).join(' ')} -C ${q(ROOT_WORK)} commit -qm ${q(`proof 873-4: ${name}`)} && git -C ${q(ROOT_WORK)} tag ${name}`)
    }
    tag('v3.0.71', (w) => { mkdirSync(join(w, 'app', 'api', 'proof-873'), { recursive: true }); writeFileSync(join(w, 'app', 'api', 'proof-873', 'route.ts'), DOOR_BROKEN) })
    tag('v3.0.72', (w) => writeFileSync(join(w, 'app', 'api', 'health', 'route.ts'), HEALTH_503))
    tag('v3.0.73', (w) => appendFileSync(join(w, 'README.md'), '\nProof 873-4: a harmless line, so the update moves this element for real.\n'))
    sh(`git -C ${q(ROOT_WORK)} push -q origin v3.0.71 v3.0.72 v3.0.73`)
  }
  sh(`chmod -R a+rX ${SRV}`)
  // a fresh Ubuntu has no /etc/gitconfig: the runner image's (it may hold a safe.directory of its own) waits aside until the end, so
  // the node's own per-call safe.directory handling is what runs here, as on a server
  GITCONFIG = read('/etc/gitconfig')
  root('rm -f /etc/gitconfig')
  const rules = [[MIRROR, `https://github.com/${SLUG}`]]
  if (SCEN === 'a') rules.push([ROOT_MIRROR, ROOT_URL.replace(/\.git$/, '')])
  for (const [to, from] of rules) {
    root(`git config --system --add url.${q(to)}.insteadOf ${q(`${from}.git`)} && git config --system --add url.${q(to)}.insteadOf ${q(from)} && git config --system --add safe.directory ${q(to)}`)
  }
  report({ phase: 'mirrors', target: TARGET.slice(0, 8), start: START, mirror: MIRROR, root: SCEN === 'a' ? out(`git -C ${q(ROOT_WORK)} rev-parse --short v3.0.73`) : null, imageGitconfig: GITCONFIG?.replace(/\s+/g, ' ').slice(0, 300) ?? null })
}
const DOOR_BROKEN = `// @api fail this build on purpose with an import of a missing module
import "proof-missing-module-873-4";

export async function GET() {
  return new Response("never built");
}
`
const HEALTH_503 = `// @api answer 503 so the check after a good build must fail
export async function GET() {
  return new Response("proof 873-4", { status: 503 });
}
`
const DOOR_NO_NAME = `import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ ok: true });
}
`

// ── 2. the server, made as a computer of the START version launches it ─────────────────────────────────────────────────────────
async function server() {
  root(`install -d -m 0700 ${LAUNCH}`)
  for (const f of ['launch.sh', 'prepare.sh', 'stages.sh', 'fractera-root.sh', 'fractera-element.sh', 'node-git.sh', 'state.sh', 'leftovers.sh']) {
    const body = sh(`git -C ${q(REPO)} show ${START}:scripts/dedicated-server/${f}`).stdout
    root(`cat > ${LAUNCH}/${f} && chmod 0700 ${LAUNCH}/${f}`, { input: body })
  }
  const ip = out("hostname -I | awk '{print $1}'")
  for (let attempt = 1; attempt <= 3; attempt++) {
    const t = Date.now()
    const rc = await follow(`bash ${LAUNCH}/launch.sh ${USER} ${FOLDER} 22 ${FORK} install ${ip}`, `${LAUNCH}/launch.out`,
      [`${LAUNCH}/launch.progress.jsonl`, `${LAUNCH}/prepare.progress.jsonl`, `${NODE}/logs/dedicated-server/install.progress.jsonl`, `${NODE}/logs/dedicated-server/start-live.progress.jsonl`], 180)
    const launch = readJson(`${LAUNCH}/launch.json`)
    report({ phase: 'install', attempt, rc, state: launch?.state ?? null, stage: launch?.stage ?? null, minutes: Math.round((Date.now() - t) / 6000) / 10, freeMb: freeMb() })
    if (rc === 0 && launch?.state === 'done') return ip
    const logs = ['launch.log', 'prepare.log'].map((f) => tail(`${LAUNCH}/${f}`, 60)).join('\n') + tail(`${NODE}/logs/dedicated-server/install.log`, 120) + tail(`${NODE}/logs/dedicated-server/start-live.log`, 80)
    console.log(logs)
    // GitHub limits unauthenticated checks per address (check-origin): the same launch continues where it stopped
    if (!/временно ограничил|rate limit/i.test(logs) || attempt === 3) throw new Error('the server was not made — the logs above')
    await sleep(120_000)
  }
}
const tail = (p, n) => `\n──── ${p} (last ${n})\n${rootOut(`tail -n ${n} ${q(p)} 2>/dev/null`, { ok: true })}`
/** Runs a root command to its end, printing every new line of its progress files as it goes. */
async function follow(cmd, log, progress, limitMin) {
  const fd = openSync('/tmp/proof-follow.log', 'w')
  const child = spawn('sudo', ['-n', 'bash', '-c', `${cmd} > ${q(log)} 2>&1`], { stdio: ['ignore', fd, fd] })
  const seen = new Map()
  let code = null
  child.on('exit', (c) => { code = c ?? 1 })
  const end = Date.now() + limitMin * 60_000
  while (code === null && Date.now() < end) {
    await sleep(10_000)
    for (const p of progress) {
      const lines = (read(p) ?? '').split('\n').filter(Boolean)
      for (const l of lines.slice(seen.get(p) ?? 0)) { try { const j = JSON.parse(l); say(`  ${p.split('/').pop().replace('.progress.jsonl', '')} · ${j.id} ${j.state}${j.detail && j.state !== 'done' ? ` — ${String(j.detail).slice(-300)}` : ''}`) } catch { /* half a line */ } }
      seen.set(p, lines.length)
    }
  }
  if (code === null) { child.kill('SIGKILL'); return 124 }
  return code
}

// ── 3. the look: HEAD's node:check run against the server node as its own user; nginx; the wall ──────────────────────────────────────
function kit() {
  for (const f of ['scripts/node-check.mjs', 'lib/deploy/node-check.cjs', 'lib/web4-items/paths.cjs']) {
    mkdirSync(dirname(join(KIT, f)), { recursive: true }); copyFileSync(join(REPO, f), join(KIT, f))
  }
  sh(`chmod -R a+rX ${KIT}`)
}
function look(expect) {
  const r = asNode(`cd ${NODE} && node ${KIT}/scripts/node-check.mjs --root ${NODE}${expect ? ` --expect ${expect}` : ''}`, { ok: true })
  const line = (r.stdout.match(/===NODE_CHECK_\w+===.*$/m) ?? [r.stderr.trim().slice(-300)])[0]
  return { ok: r.status === 0 && line.startsWith('===NODE_CHECK_OK==='), line, text: r.stdout }
}
function surroundings(ip) {
  const code = (url, host) => out(`curl -s -o /dev/null -m 20 -w '%{http_code}' ${host ? `-H ${q(`Host: ${host}`)}` : ''} ${q(url)}`, { ok: true })
  const unit = rootOut('systemctl show -p User -p ActiveState fractera-el-root-serve 2>/dev/null | tr "\\n" " "', { ok: true })
  return {
    nginxPage: code('http://127.0.0.1/', ip), nginxHealth: code('http://127.0.0.1/api/health', ip), core: code('http://localhost:24680/api/health'),
    rootUnit: unit, walls: rootOut('/usr/local/sbin/fractera-element list 2>&1 | tail -n 20', { ok: true }), ufw: rootOut('ufw status | head -n 1', { ok: true }),
    swapMb: out("free -m | awk '/Swap:/ {print $2}'"), memUsedMb: out("free -m | awk '/Mem:/ {print $3}'"), freeMb: freeMb(),
  }
}

// ── 4. «as before»: what the node is, read as root ────────────────────────────────────────────────────────────────────────────
function envKeys(text) {
  if (text == null) return null
  const o = {}
  for (const l of text.split('\n')) { const m = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(l); if (m) o[m[1]] = sha(m[2]) }
  return o
}
function pm2Apps() {
  const r = asNode('pm2 jlist', { ok: true })
  try {
    const apps = JSON.parse(r.stdout.slice(r.stdout.indexOf('[')))
    return Object.fromEntries(apps.map((a) => [a.name, { up: a.pm2_env?.status === 'online', script: [a.pm2_env?.pm_exec_path, ...(a.pm2_env?.args ?? [])].join(' ') }]))
  } catch { return { error: r.stdout.slice(-300) } }
}
function snapshot() {
  const regText = read(`${NODE}/${REG}`)
  const reg = JSON.parse(regText)
  const elements = {}
  for (const s of reg.services ?? []) {
    const dir = `${NODE}/WEB4-ITEMS/${s.kind === 'user' ? 'user' : 'core'}/${s.id}`
    if (!exists(dir)) { elements[s.id] = null; continue }
    const stampText = read(`${dir}/.install-stamp.json`)
    let live = null
    try { const st = JSON.parse(stampText); live = st.dist ?? String(st.start?.args?.[0] ?? '').split('/')[0] ?? null } catch { /* no stamp */ }
    elements[s.id] = {
      head: nodeGit(dir, 'rev-parse HEAD'), status: nodeGit(dir, 'status --porcelain --untracked-files=no'),
      stamp: sha((stampText ?? '').replace(/^ {2}"at": .*$/m, '')), live, build: live ? (read(`${dir}/${live}/BUILD_ID`) ?? '').trim() || null : null,
      env: envKeys(read(`${dir}/.env`)), envLocal: envKeys(read(`${dir}/.env.local`)), modules: sha(read(`${dir}/node_modules/.package-lock.json`)),
    }
  }
  return {
    core: { head: nodeGit(NODE, 'rev-parse HEAD'), status: nodeGit(NODE, 'status --porcelain'), registry: sha(regText), ledger: sha(read(`${NODE}/data/node/migrations.json`)), build: (read(`${NODE}/.next/BUILD_ID`) ?? '').trim() || null, modules: sha(read(`${NODE}/node_modules/.package-lock.json`)) },
    elements, procs: pm2Apps(),
  }
}
/** Every leaf that differs, as «path: before → after». */
function differences(a, b, at = '') {
  if (JSON.stringify(a) === JSON.stringify(b)) return []
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => differences(a[k], b[k], at ? `${at}.${k}` : k))
  }
  const show = (v) => (v === undefined ? '∅' : JSON.stringify(v)?.slice(0, 120))
  return [`${at}: ${show(a)} → ${show(b)}`]
}
const state = () => readJson(STATE)
const copiesLeft = () => rootOut(`ls -d ${NODE}-next-backup ${NODE}-next-backup.partial ${NODE}-node_modules-before ${NODE}-WEB4-ITEMS-aside ${NODE}/data/services/*/update-before 2>/dev/null`, { ok: true }).split('\n').filter(Boolean)

// ── 5. the update, as the door starts it; a power cut; no network ───────────────────────────────────────────────────────────────
function corePid() {
  const r = asNode('pm2 jlist', { ok: true })
  try { return JSON.parse(r.stdout.slice(r.stdout.indexOf('['))).find((a) => a.name === 'fractera-web4')?.pid || null } catch { return null }
}
function startUpdate() {
  const pid = corePid()
  if (!pid) throw new Error('the core runs no process — the door cannot be pressed')
  // app/api/node/update/route.ts `childEnv()`: the core's environment without __NEXT*, NEXT_*, AGI_*, PORT, HOSTNAME, NODE_ENV
  const env = rootOut(`tr '\\0' '\\n' < /proc/${pid}/environ`).split('\n').filter((l) => /^[A-Za-z_][A-Za-z0-9_]*=/.test(l))
    .filter((l) => { const k = l.slice(0, l.indexOf('=')); return !/^(__NEXT|NEXT_|AGI_)/.test(k) && !['PORT', 'HOSTNAME', 'NODE_ENV'].includes(k) })
  const bin = rootOut(`readlink -f /proc/${pid}/exe`)
  // the door: spawn-free node-update-run.mjs — from the core's folder, with that environment, as the core's user
  root(`cd ${NODE} && runuser -u ${USER} -- env -i ${env.map(q).join(' ')} ${q(bin)} scripts/spawn-free.mjs scripts/node-update-run.mjs`)
}
async function waitUpdate(was, { limitMin = 80, at } = {}) {
  const end = Date.now() + limitMin * 60_000
  let last = ''
  while (Date.now() < end) {
    const s = state()
    if (s && s.startedAt !== was) {
      const now = `${s.state}/${s.stage}`
      if (now !== last) { say(`  update: ${now}${s.reason ? ` — ${String(s.reason).slice(0, 240)}` : ''}`); last = now }
      if (at && s.state === 'running' && at.stages.includes(s.stage)) { const r = await at.act(s); if (r !== 'continue') return { cut: r, s } }
      if (s.state !== 'running') return { s }
    }
    await sleep(at?.fast ? 150 : 2000)
  }
  throw new Error(`the update did not end in ${limitMin} minutes`)
}
const DROPIN = `/run/systemd/system/pm2-${USER}.service.d`
function powerCut() {
  // systemd must not boot pm2 by itself in the same second (its unit has Restart=on-failure)
  root(`mkdir -p ${DROPIN} && printf '[Service]\\nRestart=no\\n' > ${DROPIN}/proof.conf && systemctl daemon-reload`)
  root(`systemctl kill -s KILL 'fractera-el-*' 2>/dev/null; systemctl kill -s KILL pm2-${USER} 2>/dev/null; pkill -KILL -u ${USER};
    for u in $(getent passwd | cut -d: -f1 | grep '^fe-'); do pkill -KILL -u "$u"; done; sleep 1; pkill -KILL -u ${USER};
    systemctl reset-failed 'fractera-el-*' pm2-${USER} 2>/dev/null; rm -rf /tmp/fractera-* /tmp/next-* 2>/dev/null; true`)
  const left = rootOut(`pgrep -u ${USER} | wc -l`, { ok: true })
  say(`  ⚡ power cut: every process of ${USER} and fe-* killed (${left} left), /tmp/fractera-* wiped`)
}
function boot() {
  root(`rm -f ${DROPIN}/proof.conf && systemctl daemon-reload && systemctl start pm2-${USER}`)
  say(`  ⏻ boot: pm2-${USER} started as at boot (pm2 resurrect)`)
}
function killUpdateOnly(s) {
  const pids = rootOut(`pgrep -u ${USER} -f 'next build|jest-worker|node-update|serve\\.mjs rebuild|spawn-free' || true`, { ok: true }).split('\n').filter(Boolean)
  for (const p of [s.pid, s.child]) if (Number.isInteger(p)) pids.push(String(p))
  root(`kill -9 ${[...new Set(pids)].join(' ')} 2>/dev/null; true`)
  say(`  ✂ the update's processes killed: ${[...new Set(pids)].join(' ')}`)
}
const NET = (op) => `for t in iptables ip6tables; do $t ${op} OUTPUT -m owner --uid-owner ${USER} ! -o lo -j REJECT; done`
const netOff = () => { root(NET('-I')); say(`  ✕ network off for ${USER} (loopback stays)`) }
const netOn = () => { root(`${NET('-D')} 2>/dev/null; ${NET('-D')} 2>/dev/null; true`); say('  ✓ network back') }
async function settled(limitMin = 30) {
  // after a boot: the core answers, then the recovery it started ends
  const end = Date.now() + limitMin * 60_000
  while (Date.now() < end) {
    const s = state()
    if (s && s.state !== 'running') return s
    await sleep(3000)
  }
  throw new Error(`the node did not settle in ${limitMin} minutes after the boot`)
}

// ── 6. targets — the mirror's main moves; the real fork never ───────────────────────────────────────────────────────────────────
const edit = (file, from, to) => { const p = join(WORK, file); const s = readFileSync(p, 'utf8'); if (s.split(from).length !== 2) throw new Error(`${file}: «${from}» must occur once`); writeFileSync(p, s.replace(from, to)) }
function target(name, change, from = TARGET) {
  sh(`git -C ${q(WORK)} checkout -q --detach ${from} && git -C ${q(WORK)} clean -qfdx`)
  if (change) { change(); sh(`git -C ${q(WORK)} add -A && git ${ID.map(q).join(' ')} -C ${q(WORK)} commit -qm ${q(`proof 873-4: ${name}`)}`) }
  const c = out(`git -C ${q(WORK)} rev-parse HEAD`)
  sh(`git -C ${q(WORK)} push -qf mirror HEAD:refs/heads/main`)
  say(`  target ${c.slice(0, 8)} — ${name}`)
  return c
}
const door = (path, body) => () => { mkdirSync(join(WORK, dirname(path)), { recursive: true }); writeFileSync(join(WORK, path), body) }
const pinRoot = (v) => () => edit(REG, '"version": "v3.0.70"', `"version": "${v}"`)

// ── 7. a case: the target, the act, the expected end ────────────────────────────────────────────────────────────────────────────
async function kase(id, what, fn) {
  const t = Date.now()
  say(`\n▶ ${id} — ${what}`)
  let failures = []
  let s = null
  try {
    const r = await fn()
    s = r.s ?? state()
    failures = r.failures ?? []
  } catch (e) { failures = [`threw: ${e.message.slice(0, 1500)}`] }
  const ok = failures.length === 0
  const notes = caseNotes.splice(0)
  report({ case: id, ok, notes, minutes: Math.round((Date.now() - t) / 6000) / 10, state: s?.state ?? null, stage: s?.stage ?? null, returned: s?.returned ?? null, recovered: s?.recovered ?? null, told: s?.told?.text?.slice(0, 200) ?? null, failures: failures.slice(0, 40) })
  if (!ok) { console.log(tail(`${NODE}/logs/node-update.log`, 160)); console.log(`state: ${JSON.stringify(s)?.slice(0, 3000)}`) }
}
/** The update must stop at `stage` and leave the node exactly as `before` was. */
function asBefore(before, s, stage, { told = true, recovered } = {}) {
  const f = []
  if (s?.state !== 'failed') f.push(`state ${s?.state}, not failed`)
  if (stage && s?.stage !== stage) f.push(`stopped at «${s?.stage}», expected «${stage}»`)
  if (s?.returned !== true) f.push(`returned: ${s?.returned}`)
  if (recovered && s?.recovered !== recovered) f.push(`recovered: ${s?.recovered}, expected ${recovered}`)
  if (told && !/^🟠 /.test(s?.told?.text ?? '')) f.push(`the word to the person: ${s?.told?.text ?? 'none'}`)
  const after = snapshot()
  if (START_RESTORES_FROM_FORK && before.core.status !== after.core.status) {
    // a status line is «XY path»; the first one lost its leading space to trim() — the path is what follows the code (second round, 22:19)
    const paths = (x) => new Set((x ?? '').split('\n').filter(Boolean).map((l) => l.replace(/^\s*\S+\s+/, '')))
    const was = paths(before.core.status)
    const now = paths(after.core.status)
    const differ = [...now].filter((p) => !was.has(p)).concat([...was].filter((p) => !now.has(p)))
    if (differ.length && differ.every((p) => SYSTEM_PART.test(p))) {
      caseNotes.push(`only system-part paths differ (${differ.length}) — the START code's own session restore writes them from origin/main, a return drops them (fixed from 1947f4d7): ${differ.slice(0, 3).join(', ')}${differ.length > 3 ? ' …' : ''}`)
      after.core.status = before.core.status
    }
  }
  f.push(...differences(before, after).map((d) => `not as before — ${d}`))
  const l = look()
  if (!l.ok) f.push(`node:check — ${l.line}`)
  const left = copiesLeft()
  if (left.length) f.push(`copies left: ${left.join(', ')}`)
  return f
}
/** The update must end done, the node new: the merge of `target`, checked, every copy dropped. */
function asNew(before, s, tgt, { recovered } = {}) {
  const f = []
  if (s?.state !== 'done') f.push(`state ${s?.state}/${s?.stage}: ${s?.reason ?? ''}`.slice(0, 400))
  if (recovered && s?.recovered !== recovered) f.push(`recovered: ${s?.recovered}, expected ${recovered}`)
  const head = nodeGit(NODE, 'rev-parse HEAD')
  if (head === before.core.head) f.push('HEAD did not move')
  if (nodeGit(NODE, 'rev-parse HEAD^2') !== tgt) f.push(`HEAD^2 is not the target ${tgt.slice(0, 8)}`)
  const l = look(head?.slice(0, 8))
  if (!l.ok) f.push(`node:check — ${l.line}`)
  const left = copiesLeft()
  if (left.length) f.push(`copies left: ${left.join(', ')}`)
  if (!/^🟢 /.test(s?.told?.text ?? '')) f.push(`the word to the person: ${s?.told?.text ?? 'none'}`)
  return f
}
async function update(at) {
  const was = state()?.startedAt ?? null
  startUpdate()
  return waitUpdate(was, { at })
}

// ── the scenarios ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
async function scenarioA() {
  const tGuard = target('a door without its @api name — the guards refuse', door('app/api/proof-873-guard/route.ts', DOOR_NO_NAME))
  await kase('A1', 'the guards stop the update → as before', async () => { const b = snapshot(); const { s } = await update(); return { s, failures: asBefore(b, s, 'guards', { told: false }) } })
  void tGuard
  target('a door importing a missing module — the core build fails', door('app/api/proof-873/route.ts', DOOR_BROKEN))
  await kase('A2', 'the core build fails → as before', async () => { const b = snapshot(); const { s } = await update(); return { s, failures: asBefore(b, s, 'core') } })
  await kase('A3', 'a second press after A2 → the same break, never «nothing to update» → as before', async () => {
    const b = snapshot(); const { s } = await update()
    const f = asBefore(b, s, 'core')
    if (!/сливаю форк: \d+ изменений/.test(read(`${NODE}/logs/node-update.log`) ?? '')) f.push('the second press did not merge the fork again')
    return { s, failures: f }
  })
  target('root v3.0.72 — its health door answers 503', pinRoot('v3.0.72'))
  await kase('A4', 'a good build whose walled element fails the check → as before', async () => { const b = snapshot(); const { s } = await update(); return { s, failures: asBefore(b, s, 'verify') } })
  target('root v3.0.71 — its build fails', pinRoot('v3.0.71'))
  await kase('A5', 'the walled element\'s build fails → as before', async () => { const b = snapshot(); const { s } = await update(); return { s, failures: asBefore(b, s, 'elements') } })
  const t6 = target('root v3.0.73 — a harmless move behind the wall', pinRoot('v3.0.73'))
  await kase('A6', 'the good update → new, root moved behind the wall', async () => {
    const b = snapshot(); const { s } = await update()
    const f = asNew(b, s, t6)
    const rootHead = snapshot().elements.root?.head
    const want = out(`git -C ${q(ROOT_WORK)} rev-parse v3.0.73^{commit}`)
    if (rootHead !== want) f.push(`root is at ${rootHead?.slice(0, 8)}, not v3.0.73 ${want.slice(0, 8)}`)
    return { s, failures: f }
  })
  const old = sh(`git -C ${q(REPO)} show d93112fe:scripts/node-update.mjs`).stdout
  target('negative control: A2\'s break with the updater of d93112fe (before 873-2)', () => { door('app/api/proof-873/route.ts', DOOR_BROKEN)(); writeFileSync(join(WORK, 'scripts', 'node-update.mjs'), old) }, t6)
  await kase('A7', 'negative control: the released updater before 873-2 at the same break leaves the node NOT as before', async () => {
    const b = snapshot(); const { s } = await update()
    const f = []
    if (s?.returned !== undefined) f.push(`the old updater knows no return, yet returned: ${s?.returned}`)
    if (differences(b, snapshot()).length === 0) f.push('the node is as before — the proof could not see a failure')
    return { s, failures: f }
  })
}
async function scenarioB() {
  target('a good target, cut in its core build')
  await kase('B1', 'a power cut in the middle of the real next build → boot → the core\'s start takes it over → as before', async () => {
    const b = snapshot()
    const { s: cutAt } = await update({ stages: ['core'], act: async () => {
      for (let i = 0; i < 120 && !rootOut(`pgrep -u ${USER} -f 'next build' || true`, { ok: true }); i++) await sleep(1000)
      await sleep(60_000); powerCut(); return 'cut'
    } })
    say(`  cut at ${cutAt.stage}`); boot()
    const s = await settled()
    const f = asBefore(b, s, 'core', { recovered: 'return' })
    if (s.from !== 'core-start') f.push(`taken over by ${s.from}, not the core's start`)
    return { s, failures: f }
  })
  await kase('B2', 'only the update\'s processes killed in the build → the reader opens the lid → the core starts → as before', async () => {
    const b = snapshot()
    await update({ stages: ['core'], act: async (s) => {
      for (let i = 0; i < 120 && !rootOut(`pgrep -u ${USER} -f 'next build' || true`, { ok: true }); i++) await sleep(1000)
      await sleep(45_000); killUpdateOnly(s); return 'killed'
    } })
    const s = await settled()
    return { s, failures: asBefore(b, s, 'core', { recovered: 'return' }) }
  })
  const t = target('a good target, cut in its skills stage', null)
  await kase('B3', 'a power cut in the skills stage → boot → finished forward → new', async () => {
    const b = snapshot()
    const r = await update({ fast: true, stages: ['skills'], act: async () => { powerCut(); return 'cut' } })
    if (!r.cut) return { s: r.s, failures: [`the skills stage was never seen running — the window was missed (${r.s?.state}/${r.s?.stage})`] }
    boot()
    const s = await settled()
    return { s, failures: asNew(b, s, t, { recovered: 'forward' }) }
  })
}
async function scenarioC() {
  target('a good target; the network goes in its elements\' stage')
  await kase('C1', 'no network from the elements\' stage → as before', async () => {
    const b = snapshot()
    let off = false
    try {
      const { s } = await update({ stages: ['elements'], act: async () => { if (!off) { netOff(); off = true } return 'continue' } })
      return { s, failures: asBefore(b, s, 'elements') }
    } finally { if (off) netOn() }
  })
  target('the core build fails after 9 natives moved and market arrived', door('app/api/proof-873/route.ts', DOOR_BROKEN))
  await kase('C2', 'the core build fails after the elements moved → as before, market stopped', async () => {
    const b = snapshot()
    const { s } = await update()
    const f = asBefore(b, s, 'core').filter((x) => !/^not as before — procs\.fractera-svc-market\./.test(x))
    const market = pm2Apps()['fractera-svc-market']
    if (market?.up) f.push('market, new in this update, still runs after the return')
    return { s, failures: f }
  })
  const t = target('the good update from 2026-11-22')
  await kase('C3', 'the good update → new: 12 elements on their pins, market answering', async () => {
    const b = snapshot()
    const { s } = await update()
    const f = asNew(b, s, t)
    const reg = JSON.parse(read(`${NODE}/${REG}`))
    for (const e of reg.services) {
      if (e.repo == null) continue
      const dir = `${NODE}/WEB4-ITEMS/${e.kind === 'user' ? 'user' : 'core'}/${e.id}`
      // the pin's commit as GitHub has it (an annotated tag peels to its commit — the last line)
      const want = out(`git ls-remote ${q(e.repo)} ${q(`refs/tags/${e.version}`)} ${q(`refs/tags/${e.version}^{}`)} | tail -n 1 | cut -f1`, { ok: true })
      const head = nodeGit(dir, 'rev-parse HEAD')
      if (!want || head !== want) f.push(`${e.id} is at ${head?.slice(0, 8)}, its pin ${e.version} is ${want?.slice(0, 8) || 'unknown'}`)
    }
    return { s, failures: f }
  })
}

// ── the run ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────
let code = 0
try {
  runner()
  mirrors()
  const ip = await server()
  kit()
  const l = look()
  report({ phase: 'look', ok: l.ok, line: l.line, ...surroundings(ip) })
  if (!l.ok) { console.log(l.text); throw new Error('the server node does not pass its own look after the install') }
  const t = Date.now()
  root(`cp -a ${NODE}/node_modules /home/${USER}/proof-nm-copy && rm -rf /home/${USER}/proof-nm-copy`)
  report({ phase: 'measure', coreModulesCopySeconds: Math.round((Date.now() - t) / 1000), coreModulesMb: Number(rootOut(`du -sm ${NODE}/node_modules | cut -f1`)), nextMb: Number(rootOut(`du -sm ${NODE}/.next | cut -f1`)) })
  if (SCEN === 'a') await scenarioA()
  if (SCEN === 'b') await scenarioB()
  if (SCEN === 'c') await scenarioC()
  report({ phase: 'end', ...surroundings(ip) })
} catch (e) {
  console.log(`\n🛑 ${e.stack ?? e}`)
  code = 1
} finally {
  // the next CI step builds the checkout: the server node stops and the git rewrite goes, so nothing of the proof reaches that build
  root(`runuser -l ${USER} -c 'pm2 kill' >/dev/null 2>&1; systemctl stop 'fractera-el-*' >/dev/null 2>&1; rm -f /etc/gitconfig; true`, { ok: true })
  if (GITCONFIG != null) root('cat > /etc/gitconfig', { input: GITCONFIG, ok: true })
}
const cases = results.filter((r) => r.case)
console.log(`\n${'─'.repeat(100)}\nscenario ${SCEN.toUpperCase()} from ${START}:`)
for (const r of cases) console.log(`  ${r.ok ? '✓' : '✗'} ${r.case} ${r.minutes} min — ${r.state}/${r.stage}${r.recovered ? ` (${r.recovered})` : ''}${r.ok ? '' : ` — ${r.failures[0]}`}${r.notes?.length ? ` · note: ${r.notes[0]}` : ''}`)
if (code === 0 && cases.some((r) => !r.ok)) code = 1
console.log(`${cases.filter((r) => r.ok).length} of ${cases.length} cases as expected`)
process.exit(code)
