// 920-10: a skills table row both sides changed — «| <group> | <mode> | `a` (words), `b`, … |» of an element's `.claude/modes/build.md`
// — is merged by its entries before git merge-file sees the file. The element's entries stay as they are; an entry the template added
// since the base comes in after its neighbour; one the template dropped goes; one the template reworded is reworded only where the
// element kept the base's words. ✗ 2026-12-06: auth's build-skills row (its own entries) and the template's new `serve-callers` were one
// line changed on both sides, git merge-file conflicted and the native rollout of v0.1.100 stopped. Run: npm run test:skill-rows

const cells = (line) => /^\|\s*([^|]*?)\s*\|\s*([^|]*?)\s*\|\s*(.*?)\s*\|\s*$/.exec(line)
const rowKey = (line) => (/^\|\s*([^|]+?)\s*\|/.exec(line) ?? [])[1] ?? null

/** The entries of a skills cell: «`name` (words, with `code`)» joined by «, » — split only outside parentheses and backticks. */
export function entries(cell) {
  const out = []
  let depth = 0
  let tick = false
  let cur = ''
  for (let i = 0; i < cell.length; i++) {
    const c = cell[i]
    if (c === '`') tick = !tick
    else if (!tick && c === '(') depth++
    else if (!tick && c === ')') depth = Math.max(0, depth - 1)
    if (!tick && depth === 0 && c === ',' && cell[i + 1] === ' ' && cell[i + 2] === '`') { out.push(cur.trim()); cur = ''; i++; continue }
    cur += c
  }
  if (cur.trim()) out.push(cur.trim())
  return out.map((text) => [(/^`([^`]+)`/.exec(text) ?? [])[1] ?? null, text])
}

/** One row merged by entries, or null when it is not a skills row (an entry without a `name`) — then git merge-file decides. */
export function mergeRow(ours, base, theirs) {
  const [co, cb, ct] = [ours, base, theirs].map(cells)
  if (!co || !cb || !ct) return null
  const [O, B, T] = [co[3], cb[3], ct[3]].map(entries)
  if ([O, B, T].some((list) => !list.length || list.some(([name]) => !name))) return null
  const inBase = new Map(B)
  const inTheirs = new Map(T)
  const inOurs = new Map(O)
  const result = []
  for (const [name, text] of O) {
    if (inBase.has(name) && !inTheirs.has(name)) continue
    const reworded = inTheirs.has(name) && inBase.get(name) === text && inTheirs.get(name) !== text
    result.push([name, reworded ? inTheirs.get(name) : text])
  }
  T.forEach(([name, text], i) => {
    if (inBase.has(name) || inOurs.has(name)) return
    const prev = T.slice(0, i).reverse().find(([p]) => result.some(([r]) => r === p))
    const at = prev ? result.findIndex(([r]) => r === prev[0]) + 1 : result.length
    result.splice(at, 0, [name, text])
  })
  return `| ${co[1]} | ${co[2]} | ${result.map(([, text]) => text).join(', ')} |`
}

/** The three texts with every skills row both sides changed set to its merged row in all three — git merge-file then sees no change
 *  there. A row is found by its first cell; only the first row of a key counts. */
export function premergeRows(ours, base, theirs) {
  const [o, b, t] = [ours, base, theirs].map((s) => s.replace(/\r\n/g, '\n').split('\n'))
  const byKey = (lines) => {
    const m = new Map()
    lines.forEach((l, i) => { if (/^\|/.test(l)) { const k = rowKey(l); if (k && !m.has(k)) m.set(k, i) } })
    return m
  }
  const [ko, kb, kt] = [o, b, t].map(byKey)
  for (const [k, ib] of kb) {
    if (!ko.has(k) || !kt.has(k)) continue
    const io = ko.get(k)
    const it = kt.get(k)
    if (o[io] === b[ib] || t[it] === b[ib] || o[io] === t[it]) continue
    const merged = mergeRow(o[io], b[ib], t[it])
    if (!merged) continue
    o[io] = merged
    b[ib] = merged
    t[it] = merged
  }
  return [o, b, t].map((lines) => lines.join('\n'))
}
