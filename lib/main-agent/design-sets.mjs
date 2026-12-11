// DESIGN SETS OF AN ELEMENT — «заходы» (node step 950-1). Roma, 2026-12-11, Telegram 530: «мы запрещаем больше пяти навыков за один
// заход но это же не связывают ограничения в будущем?»; 506: at most five, «иначе человек залипнет навечно и сожжёт все токены».
// A set is ONE comparison of at most five design skills for one TARGET — the element's own face (`site`) or a file of its projects
// (`file:<id>`). Sets are unlimited; each keeps its history: who took part, who won and why. The last winner of a target defends its
// title — a new set seats it first (champion and challengers), so a new set can never end worse than the last one.
// 🔒 The cap lives in the INSERT itself, never in a screen: the sixth skill is not written, whoever calls — the element's door, the core's
// computer tab, `npm run design`. One open set per target, held by a partial unique index.
// Pure logic over an injected `sql(statement, params) → rows`: the store gives it the element's own space of the node's database
// (`element-design-store.ts`), the test gives it node:sqlite (`scripts/design-sets.test.mjs`).
// 950-8: a project file's prototypes are DATA — each becomes an artifact of that file (950-5). The core's «next» asks for ONE of a member
// of the file's open set (`requestFile`), the element's own report finishes it with the artifact's id (`made`). They never live in
// `design_runs`: its key has no target, so a site run and a file run of one skill would collide there.

export const LIMIT = 5
export const TARGET = /^(site|file:[A-Za-z0-9_-]{1,64})$/
/** A file prototype asked and not made counts as being built this long — then it is «missing» and may be asked again. */
export const FILE_RUN_TTL_MS = 2 * 3600_000
/** An artifact's id in the element's projects store (`lib/projects/threads.mjs` of the template: lower-case latin and digits). */
export const ARTIFACT_ID = /^[a-z0-9]{12,40}$/
const FILE = /^file:/

export const SETS_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS design_sets (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    target     TEXT NOT NULL,
    title      TEXT,
    champion   TEXT,
    winner     TEXT,
    why        TEXT,
    created_at TEXT NOT NULL,
    closed_at  TEXT
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS design_sets_open ON design_sets (target) WHERE closed_at IS NULL`,
  `CREATE TABLE IF NOT EXISTS design_set_skills (
    set_id   INTEGER NOT NULL,
    mark     TEXT NOT NULL,
    added_at TEXT NOT NULL,
    PRIMARY KEY (set_id, mark)
  )`,
  `CREATE TABLE IF NOT EXISTS design_file_prototypes (
    prototype    TEXT NOT NULL PRIMARY KEY,
    target       TEXT NOT NULL,
    set_id       INTEGER NOT NULL,
    mark         TEXT NOT NULL,
    artifact     TEXT,
    requested_at TEXT NOT NULL,
    made_at      TEXT
  )`,
]

const runOf = (x) => ({
  prototype: String(x.prototype), target: String(x.target), set: Number(x.set_id), mark: String(x.mark),
  artifact: x.artifact == null ? null : String(x.artifact), requestedAt: String(x.requested_at), madeAt: x.made_at == null ? null : String(x.made_at),
})

const row = (x) => (x ? {
  id: Number(x.id), target: String(x.target), title: x.title == null ? null : String(x.title), champion: x.champion == null ? null : String(x.champion),
  winner: x.winner == null ? null : String(x.winner), why: x.why == null ? null : String(x.why), createdAt: String(x.created_at),
  closedAt: x.closed_at == null ? null : String(x.closed_at),
} : null)

/** The sets of one element: `sql` opens exactly its own space. `limit` exists for the test's negative control only. */
export function designSets(sql, { now = () => new Date().toISOString(), limit = LIMIT } = {}) {
  const check = (target) => { if (!TARGET.test(String(target))) throw new Error(`not a design target: ${target}`) }

  async function current(target) {
    check(target)
    return row((await sql('SELECT * FROM design_sets WHERE target = ? AND closed_at IS NULL ORDER BY id DESC LIMIT 1', [target]))[0])
  }

  async function members(setId) {
    return (await sql('SELECT mark FROM design_set_skills WHERE set_id = ? ORDER BY added_at, rowid', [setId])).map((x) => String(x.mark))
  }

  /** The open set of a target, opened when none is — with the last winner seated first. */
  async function open(target, { title = null } = {}) {
    const cur = await current(target)
    if (cur) return cur
    const last = (await sql('SELECT winner FROM design_sets WHERE target = ? AND closed_at IS NOT NULL AND winner IS NOT NULL ORDER BY id DESC LIMIT 1', [target]))[0]
    const champion = last?.winner == null ? null : String(last.winner)
    try {
      await sql('INSERT INTO design_sets (target, title, champion, created_at) VALUES (?, ?, ?, ?)', [target, title, champion, now()])
    } catch (e) {
      // another call opened it a moment ago — the index refused the second open set; that one is the set
      const again = await current(target)
      if (again) return again
      throw e
    }
    const made = await current(target)
    if (champion) await sql('INSERT INTO design_set_skills (set_id, mark, added_at) VALUES (?, ?, ?)', [made.id, champion, now()])
    return made
  }

  async function count(setId, mark) {
    const r = (await sql('SELECT COUNT(*) AS n, SUM(CASE WHEN mark = ? THEN 1 ELSE 0 END) AS mine FROM design_set_skills WHERE set_id = ?', [mark, setId]))[0] ?? {}
    return { n: Number(r.n ?? 0), mine: Number(r.mine ?? 0) > 0 }
  }

  /** A star: into the open set of the target, if fewer than five are there. `{ ok, count, left }` or `{ ok: false, reason: 'limit-5' }`. */
  async function star(target, mark) {
    const set = await open(target)
    const ts = now()
    // 🔒 the cap and the duplicate check are one statement — two presses at four never make six
    await sql(`INSERT INTO design_set_skills (set_id, mark, added_at)
      SELECT ?, ?, ? WHERE (SELECT COUNT(*) FROM design_set_skills WHERE set_id = ?) < ?
        AND NOT EXISTS (SELECT 1 FROM design_set_skills WHERE set_id = ? AND mark = ?)`, [set.id, mark, ts, set.id, limit, set.id, mark])
    const c = await count(set.id, mark)
    if (!c.mine) return { ok: false, reason: `limit-${LIMIT}`, set: set.id, count: c.n, left: 0 }
    return { ok: true, set: set.id, count: c.n, left: Math.max(0, LIMIT - c.n) }
  }

  async function unstar(target, mark) {
    const set = await current(target)
    if (!set) return { ok: true, set: null, count: 0, left: LIMIT }
    await sql('DELETE FROM design_set_skills WHERE set_id = ? AND mark = ?', [set.id, mark])
    const c = await count(set.id, mark)
    return { ok: true, set: set.id, count: c.n, left: Math.max(0, LIMIT - c.n) }
  }

  /** The winner of the open set — one of its own members; the set closes and the next one will seat it as the champion.
   *  @param {string} target @param {string} mark @param {string | null} [why] */
  async function approve(target, mark, why = null) {
    const set = await current(target)
    if (!set) return { ok: false, reason: 'no-open-set' }
    if (!(await members(set.id)).includes(mark)) return { ok: false, reason: 'not-in-set' }
    await sql('UPDATE design_sets SET winner = ?, why = ?, closed_at = ? WHERE id = ? AND closed_at IS NULL', [mark, why, now(), set.id])
    return { ok: true, set: set.id, winner: mark }
  }

  /** The open set with its members, and the closed ones newest first — each with who took part, who won and why. */
  async function view(target) {
    const cur = await current(target)
    const closed = (await sql('SELECT * FROM design_sets WHERE target = ? AND closed_at IS NOT NULL ORDER BY id DESC LIMIT 50', [target])).map(row)
    const history = []
    for (const s of closed) history.push({ ...s, skills: await members(s.id) })
    const skills = cur ? await members(cur.id) : []
    return { target, limit: LIMIT, set: cur ? { ...cur, skills, count: skills.length, left: Math.max(0, LIMIT - skills.length) } : null, history }
  }

  /** What each skill did in this target's closed sets — for the library's marks («заход 1 · проиграл»). */
  async function tried(target) {
    check(target)
    const rows = await sql(`SELECT k.mark AS mark, s.id AS id, s.winner AS winner FROM design_set_skills k JOIN design_sets s ON s.id = k.set_id
      WHERE s.target = ? AND s.closed_at IS NOT NULL ORDER BY s.id`, [target])
    /** @type {Record<string, { set: number, won: boolean }>} */
    const out = {}
    for (const r of rows) out[String(r.mark)] = { set: Number(r.id), won: String(r.winner ?? '') === String(r.mark) }
    return out
  }

  /** 950-3: every target that has a set — the open set's count, the last winner, the title — for the studio's «Дизайны проектов». */
  async function targets() {
    const rows = await sql(`SELECT target, MAX(title) AS title, MAX(id) AS last FROM design_sets GROUP BY target ORDER BY last DESC LIMIT 50`)
    const out = []
    for (const r of rows) {
      const target = String(r.target)
      const cur = await current(target)
      const won = (await sql('SELECT winner FROM design_sets WHERE target = ? AND winner IS NOT NULL ORDER BY id DESC LIMIT 1', [target]))[0]
      out.push({ target, title: r.title == null ? null : String(r.title), count: cur ? (await members(cur.id)).length : 0, open: Boolean(cur), winner: won?.winner == null ? null : String(won.winner) })
    }
    return out
  }

  /** 950-1: the computer tab's old «saved for testing» marks become the first set of `site`, once, as they are (no cap on the past). */
  async function adopt(marks) {
    if (!marks.length) return { ok: true, adopted: 0 }
    const any = (await sql("SELECT COUNT(*) AS n FROM design_sets WHERE target = 'site'"))[0]
    if (Number(any?.n ?? 0) > 0) return { ok: true, adopted: 0 }
    const set = await open('site')
    for (const m of marks) await sql('INSERT OR IGNORE INTO design_set_skills (set_id, mark, added_at) VALUES (?, ?, ?)', [set.id, m, now()])
    return { ok: true, adopted: marks.length }
  }

  // ── 950-8: a project file's prototypes ──────────────────────────────────────────────────────────────────────────────────────────
  const fileTarget = (target) => { check(target); return FILE.test(String(target)) }

  /** The core asked the element's design pass for ONE prototype of `mark` — a member of the file's open set. */
  async function requestFile(target, mark, prototype) {
    if (!fileTarget(target)) return { ok: false, reason: 'not-a-file' }
    const set = await current(target)
    if (!set) return { ok: false, reason: 'no-open-set' }
    if (!(await members(set.id)).includes(mark)) return { ok: false, reason: 'not-in-set' }
    await sql('INSERT INTO design_file_prototypes (prototype, target, set_id, mark, requested_at) VALUES (?, ?, ?, ?, ?)', [prototype, target, set.id, mark, now()])
    return { ok: true, set: set.id, prototype }
  }

  /** The element's report: its prototype became the artifact `artifact` of the file. Only a run the core asked for, of that target. */
  async function made(target, prototype, artifact) {
    if (!fileTarget(target)) return { ok: false, reason: 'not-a-file' }
    if (!ARTIFACT_ID.test(String(artifact ?? ''))) return { ok: false, reason: 'bad-artifact' }
    const run = (await sql('SELECT * FROM design_file_prototypes WHERE prototype = ?', [String(prototype ?? '')]))[0]
    if (!run) return { ok: false, reason: 'not-requested' }
    if (String(run.target) !== target) return { ok: false, reason: 'wrong-target' }
    await sql('UPDATE design_file_prototypes SET artifact = ?, made_at = ? WHERE prototype = ?', [artifact, now(), String(prototype)])
    return { ok: true, set: Number(run.set_id), mark: String(run.mark), artifact }
  }

  /** Every run of a file target, the newest first. */
  async function fileRuns(target) {
    if (!fileTarget(target)) return []
    return (await sql('SELECT * FROM design_file_prototypes WHERE target = ? ORDER BY requested_at DESC, rowid DESC', [target])).map(runOf)
  }

  /** The runs asked and not made within `ttl`, whichever file — the element has ONE design pass, one prototype at a time. */
  async function pendingFiles(ttl = FILE_RUN_TTL_MS) {
    const since = new Date(Date.parse(now()) - ttl).toISOString()
    return (await sql('SELECT * FROM design_file_prototypes WHERE made_at IS NULL AND requested_at >= ? ORDER BY requested_at', [since])).map(runOf)
  }

  /** The open set's members with their prototypes: this set's run of each skill; the champion keeps the artifact it won with. */
  async function fileMembers(target, ttl = FILE_RUN_TTL_MS) {
    if (!fileTarget(target)) return []
    const set = await current(target)
    if (!set) return []
    const [marks, runs] = [await members(set.id), await fileRuns(target)]
    const at = Date.parse(now())
    return marks.map((mark) => {
      const champion = set.champion === mark
      const run = runs.find((r) => r.set === set.id && r.mark === mark) ?? (champion ? runs.find((r) => r.mark === mark && r.artifact) : null) ?? null
      const status = !run ? 'waiting' : run.artifact ? 'ready' : at - Date.parse(run.requestedAt) < ttl ? 'building' : 'missing'
      return { mark, champion, prototype: run?.prototype ?? null, artifact: run?.artifact ?? null, status }
    })
  }

  /** A file's winner — the member whose READY prototype the person approved; no pin, no build: the set closes, the next seats it.
   *  @param {string} target @param {string} prototype @param {string | null} [why] */
  async function approveFile(target, prototype, why = null) {
    if (!fileTarget(target)) return { ok: false, reason: 'not-a-file' }
    if (!(await current(target))) return { ok: false, reason: 'no-open-set' }
    const m = (await fileMembers(target)).find((x) => x.prototype === prototype)
    if (!m) return { ok: false, reason: 'not-in-set' }
    if (m.status !== 'ready') return { ok: false, reason: 'not-ready' }
    const r = await approve(target, m.mark, why)
    return r.ok ? { ...r, artifact: m.artifact } : r
  }

  return { current, members, open, star, unstar, approve, view, tried, targets, adopt, requestFile, made, fileRuns, pendingFiles, fileMembers, approveFile }
}
