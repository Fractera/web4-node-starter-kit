// Node step 950-1: design sets («заходы») — at most five skills per set, held by the INSERT itself; sets unlimited; the last winner
// defends its title in the next set; two targets never share a count; the computer tab's old marks become the first set of `site`.
// The real SQL runs on node:sqlite in memory — the same statements the element's own space of the node's database runs. The negative
// control runs the same scenario with the cap lifted and must see a sixth skill written. `npm run test:design-sets`.
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { LIMIT, SETS_SCHEMA, designSets } from '../lib/main-agent/design-sets.mjs'

let passed = 0
const ok = (c, what) => { assert.ok(c, what); passed++ }

function space() {
  const db = new DatabaseSync(':memory:')
  for (const s of SETS_SCHEMA) db.exec(s)
  let tick = 0
  const sql = async (statement, params = []) => {
    const st = db.prepare(statement)
    return /^\s*(SELECT|WITH)/i.test(statement) ? st.all(...params) : (st.run(...params), [])
  }
  // a clock that moves: the order of members is the order of stars
  const now = () => new Date(Date.UTC(2026, 11, 11, 12, 0, tick++)).toISOString()
  return { db, sql, now }
}

const marks = ['a/x@one', 'b/y@two', 'c/z@three', 'd/w@four', 'e/v@five', 'f/u@six', 'g/t@seven']

{
  const { sql, now } = space()
  const sets = designSets(sql, { now })
  ok(LIMIT === 5, 'the limit is five (Roma 506)')
  for (let i = 0; i < 5; i++) {
    const r = await sets.star('site', marks[i])
    ok(r.ok && r.count === i + 1 && r.left === 4 - i, `star ${i + 1} passes, «можете добавить ещё ${4 - i}»`)
  }
  const sixth = await sets.star('site', marks[5])
  ok(!sixth.ok && sixth.reason === 'limit-5' && sixth.count === 5 && sixth.left === 0, 'the sixth is refused and not written')
  ok((await sets.view('site')).set.skills.length === 5, 'the set still holds five')
  ok((await sets.star('site', marks[2])).ok && (await sets.view('site')).set.count === 5, 'a star on a member is not a second place')
  const un = await sets.unstar('site', marks[1])
  ok(un.ok && un.count === 4 && un.left === 1, 'an unstar frees a place')
  ok((await sets.star('site', marks[5])).ok, 'and the freed place takes another skill')

  // another target keeps its own count
  const f = await sets.star('file:thr_42', marks[6])
  ok(f.ok && f.count === 1, 'a project file has its own set and count')
  ok((await sets.view('site')).set.count === 5, 'the site set is untouched by the file')

  // the winner closes the set; the next set seats it first
  ok(!(await sets.approve('site', marks[6])).ok, 'a winner must have taken part')
  const won = await sets.approve('site', marks[3], 'the calmest type')
  ok(won.ok && won.winner === marks[3], 'the winner is written with why')
  const next = await sets.open('site')
  ok(next.champion === marks[3], 'the next set names the champion')
  const v = await sets.view('site')
  ok(v.set.skills[0] === marks[3] && v.set.count === 1 && v.set.left === 4, 'the champion holds one of the five places')
  ok(v.history.length === 1 && v.history[0].winner === marks[3] && v.history[0].why === 'the calmest type' && v.history[0].skills.length === 5, 'the closed set keeps its members, winner and why')
  const t = await sets.tried('site')
  ok(t[marks[3]].won === true && t[marks[0]].won === false && t[marks[0]].set === v.history[0].id, 'the library knows who won and who lost in which set')

  // 950-3: the targets that have a set — the site (closed + a new open one) and a project file
  const ts = await sets.targets()
  const site = ts.find((x) => x.target === 'site')
  const file = ts.find((x) => x.target === 'file:thr_42')
  ok(site && site.open && site.count === 1 && site.winner === marks[3], 'the site: an open set with its champion, the last winner')
  ok(file && file.open && file.count === 1 && file.winner === null, 'a project file: its own open set, no winner yet')

  // one open set per target, even when two calls open at once
  const [p, q] = await Promise.all([sets.open('file:thr_7'), sets.open('file:thr_7')])
  ok(p.id === q.id, 'two opens at once give one set')
  let refused = false
  try { await sql("INSERT INTO design_sets (target, created_at) VALUES ('file:thr_7', 'x')") } catch { refused = true }
  ok(refused, 'the index refuses a second open set of a target')
  let bad = false
  try { await sets.star('../../etc', marks[0]) } catch { bad = true }
  ok(bad, 'a target outside the form is refused')
}

{
  // the computer tab's old marks — seven saved for testing before the cap — become the first set as they are, once
  const { sql, now } = space()
  const sets = designSets(sql, { now })
  const a = await sets.adopt(marks)
  ok(a.adopted === 7 && (await sets.view('site')).set.count === 7, 'the past is adopted whole')
  ok((await sets.adopt(['h/s@eight'])).adopted === 0, 'and only once')
  ok(!(await sets.star('site', 'h/s@eight')).ok, 'no new star while seven are there')
  for (const m of marks.slice(0, 2)) await sets.unstar('site', m)
  ok(!(await sets.star('site', 'h/s@eight')).ok, 'five remain — still no place (the cap counts what is there)')
  await sets.unstar('site', marks[2])
  ok((await sets.star('site', 'h/s@eight')).ok, 'four remain — a place opens')
}

{
  // negative control: the same scenario with the cap lifted writes the sixth — the checks above would fail without the cap
  const { sql, now } = space()
  const loose = designSets(sql, { now, limit: 99 })
  for (const m of marks.slice(0, 6)) await loose.star('site', m)
  ok((await loose.view('site')).set.count === 6, 'negative control: without the cap the sixth is written')
}

console.log(`===DESIGN_SETS_OK=== ${passed} checks: five per set in the INSERT, sets unlimited, the champion seated, targets apart`)
