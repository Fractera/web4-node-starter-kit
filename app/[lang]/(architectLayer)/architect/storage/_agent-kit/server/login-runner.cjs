// SIGN IN TO CLAUDE FROM TELEGRAM, NO MODEL (node step 898-3). Roma 3034 (2026-12-02): «возможность получить код активации скопировать
// его прочитать подсказку что этот код нужно ставить в браузер телефона где активирована подписка, получить токен и вставить его обратно».
// The panel's terminal sign-in (267-2) needs a computer: the person reads the link in a terminal and types the code into it. Here the node
// runs the same `claude auth login` in a pty of THAT account's shell (the bridge gives it: its Claude home; on a server behind the wall as
// the element), hands the link to a screen, takes the code back and proves the sign-in by `claude auth status --json` in the same shell.
// Words of Claude Code 2.1.334, measured 2026-12-02 in a scratch home (898-3): before the code «Paste code here if prompted >»; a wrong
// code «Couldn't log in: That code wasn't accepted…» and the command exits; success «Login successful.» (its binary).
// 🔒 One runner per account; it lives only while a sign-in waits — 10 minutes at most, then the shell is closed.
// 🔒 The link and the code are never logged, never written to a file, never kept after the runner ends.
'use strict'

const CAP_MS = 10 * 60_000
const LINK_MS = 25_000
const ANSWER_MS = 60_000
const STATUS_MS = 20_000
/** 922-6: how long the login process may linger after «Login successful» before an Enter is pressed for it, and after that Enter. */
const ENDED_MS = 8_000
const CODE = /^[A-Za-z0-9_#.~%=-]{8,800}$/

const plain = (s) => String(s)
  .replace(/\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, '')
  .replace(/\x1b\[\d*C/g, ' ')
  .replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '')

// 922-6 (Roma, Telegram 4357, 4359: «очень долго обрабатывается вход потом выходит ошибка но по факту я все равно вошёл»): after
// «Login successful» `claude auth login` was still running, so the status line written next was eaten by the login program, never run
// by the shell — the screen showed the echo and a bare prompt («claude auth status --json⏎%»), the runner waited 20 s and said
// `not-signed-in` while the account was signed in. The login is started with a marker echoed by the SHELL when the login program has
// ended; the status is asked only after it (an Enter is pressed once if the program waits for one). The marker is computed by the shell
// (`$((1+1))` in zsh and bash; cmd.exe — the login shell on Windows (claude-cli.cjs shellCandidates) — expands `%OS:~0,0%` to nothing),
// so the terminal's echo of the command never matches it.
const ENDED = '__fractera_login_2_ended__'
const loginLine = (bin, platform = process.platform) => (platform === 'win32'
  ? `${bin} auth login & echo __fractera_login_%OS:~0,0%2_ended__`
  : `${bin} auth login; echo __fractera_login_$((1+1))_ended__`)
const ended = (text) => (plain(text).includes(ENDED) ? true : null)

/** What the CLI said after the code: 'rejected' · 'success' · null (nothing yet). */
function outcomeOf(text) {
  const t = plain(text)
  if (/Couldn't log in|wasn't accepted|Login failed/i.test(t)) return 'rejected'
  if (/Login successful/i.test(t)) return 'success'
  return null
}

/** `claude auth status --json` in the screen: { loggedIn, email } once its JSON is printed, else null. */
function statusOf(text) {
  // ✗ 2026-12-05 (aifa.dev, CLI 2.1.323 behind the wall: «the status does not show a sign-in» while `claude auth status --json` as the
  // element said loggedIn true): the shell's screen may break or glue the JSON's words — it is read with every space taken out.
  const t = plain(text).replace(/\s+/g, '')
  const m = /"loggedIn":(true|false)/.exec(t)
  if (!m) return null
  const e = /"email":"([^"@]+@[^"]+)"/.exec(t)
  return { loggedIn: m[1] === 'true', email: e ? e[1] : null }
}

/**
 * @param {{ spawnShell: (service: string) => { proc: { onData: Function, onExit: Function, write: Function, kill: Function }, stop?: Function } | { reason: string },
 *   extractLink: (text: string) => string | null, bin: () => string, onSignedIn?: (service: string) => void, log?: (line: string) => void,
 *   timers?: { cap?: number, link?: number, answer?: number, status?: number } }} deps
 */
function create(deps) {
  const runs = new Map()
  const ms = { cap: CAP_MS, link: LINK_MS, answer: ANSWER_MS, status: STATUS_MS, ended: ENDED_MS, ...(deps.timers || {}) }
  const log = deps.log || ((l) => console.log(l))

  function end(service, why) {
    const r = runs.get(service)
    if (!r) return
    runs.delete(service)
    clearTimeout(r.cap)
    try { r.proc.kill() } catch { /* already gone */ }
    try { r.stop?.() } catch { /* the wall's unit is stopped by its own timer */ }
    log(`[claude-login] ${service}: ${why}`)
  }

  /** Wait until `test(buffer since mark)` gives a value, or the time is out (null). */
  function until(r, mark, test, max) {
    return new Promise((resolve) => {
      const t0 = Date.now()
      const tick = () => {
        if (r.gone) return resolve(null)
        const v = test(r.buffer.slice(mark))
        if (v) return resolve(v)
        if (Date.now() - t0 >= max) return resolve(null)
        setTimeout(tick, 150)
      }
      tick()
    })
  }

  /** Start a sign-in (or give the one that waits): { ok, link } · { ok: false, reason }. */
  async function start(service) {
    const live = runs.get(service)
    if (live && live.link) return { ok: true, link: live.link, startedAt: live.at }
    if (live) end(service, 'a stuck start replaced')
    const sh = deps.spawnShell(service)
    if (!sh || !sh.proc) return { ok: false, reason: (sh && sh.reason) || 'no-shell' }
    const r = { proc: sh.proc, stop: sh.stop, buffer: '', link: null, at: new Date().toISOString(), gone: false, busy: false }
    runs.set(service, r)
    r.cap = setTimeout(() => end(service, 'closed after 10 minutes without a code'), ms.cap)
    r.cap.unref?.()
    sh.proc.onData((d) => { r.buffer = (r.buffer + d).slice(-64_000) })
    sh.proc.onExit(() => { r.gone = true; if (runs.get(service) === r) end(service, 'the shell ended') })
    setTimeout(() => { try { sh.proc.write(`${loginLine(deps.bin())}\r`) } catch { /* closed */ } }, 800)
    const link = await until(r, 0, (b) => deps.extractLink(b), ms.link)
    if (!link) { end(service, 'no sign-in link from claude auth login'); return { ok: false, reason: 'no-link' } }
    r.link = link
    log(`[claude-login] ${service}: the link is shown (it is not logged)`)
    return { ok: true, link, startedAt: r.at }
  }

  /** The person's code: { ok: true, email } · { ok: false, reason: 'no-run' | 'bad-code' | 'busy' | 'code-rejected' | 'no-answer' | 'not-signed-in' }. */
  async function code(service, text) {
    const r = runs.get(service)
    if (!r || !r.link) return { ok: false, reason: 'no-run' }
    const c = String(text ?? '').trim()
    if (!CODE.test(c)) return { ok: false, reason: 'bad-code' }
    if (r.busy) return { ok: false, reason: 'busy' }
    r.busy = true
    const mark = r.buffer.length
    try { r.proc.write(`${c}\r`) } catch { end(service, 'the shell closed before the code'); return { ok: false, reason: 'no-run' } }
    const out = await until(r, mark, outcomeOf, ms.answer)
    if (out === 'rejected') { end(service, 'the code was not accepted'); return { ok: false, reason: 'code-rejected' } }
    if (out !== 'success') { end(service, 'no answer to the code'); return { ok: false, reason: 'no-answer' } }
    // 922-6: the login program must have ended before the shell can run the proof — an Enter once if it still waits
    if (!(await until(r, mark, ended, ms.ended))) {
      try { r.proc.write('\r') } catch { /* closed */ }
      if (!(await until(r, mark, ended, ms.ended))) log(`[claude-login] ${service}: the login program did not end after «Login successful» — the status is asked anyway`)
    }
    // the proof: the same shell — the same user, the same Claude home — asks Claude Code who is signed in
    const mark2 = r.buffer.length
    try { r.proc.write(`${deps.bin()} auth status --json\r`) } catch { /* closed */ }
    const st = await until(r, mark2, statusOf, ms.status)
    if (!st || !st.loggedIn) {
      // aifa.dev's question (Roma's Telegram 3956: «проверены на выводе CLI 2.1.323?»): the next miss names what the shell printed — its last
      // characters with the spaces kept as the screen gave them and any e-mail hidden, so the cause is read, never guessed.
      const tail = plain(r.buffer.slice(mark2)).slice(-240).replace(/[^\s"@]+@[^\s"]+/g, '<email>').replace(/[\r\n]+/g, '⏎')
      end(service, `the status does not show a sign-in · ${st ? 'loggedIn false' : 'no loggedIn in the answer'} · the shell printed: «${tail}»`)
      return { ok: false, reason: 'not-signed-in' }
    }
    let same = false // the same account signed in again while its limit is used up — not a switch (944-7)
    try { same = deps.onSignedIn?.(service, st.email) === 'same' } catch { /* the state is cleared by the next good turn anyway */ }
    end(service, 'signed in')
    return { ok: true, email: st.email, ...(same ? { same: true } : {}) }
  }

  /** Is a sign-in waiting for this account? Never the link's state beyond «there is one». */
  const state = (service) => {
    const r = runs.get(service)
    return r && r.link ? { waiting: true, startedAt: r.at } : { waiting: false, startedAt: null }
  }
  const cancel = (service) => { const had = runs.has(service); end(service, 'cancelled by the person'); return { ok: true, had } }

  return { start, code, state, cancel }
}

module.exports = { create, outcomeOf, statusOf, CODE, loginLine, ENDED }
