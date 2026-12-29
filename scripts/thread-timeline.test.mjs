// Samples of the chat timeline's pure rules and the flow view's layout (node step 912-3; tools `thread-timeline` and `flow-view`).
// The tools' own TypeScript files are transpiled here by the project's `typescript` (no reliance on a Node that strips types — a server
// may run an older one) into a temporary folder and imported. Exit code 1 on any miss.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import ts from "typescript"

const dir = mkdtempSync(join(tmpdir(), "thread-timeline-"))
const load = (rel) => {
  const src = readFileSync(new URL(`../${rel}`, import.meta.url), "utf8")
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
  const file = join(dir, `${rel.replace(/[/.]/g, "_")}.mjs`)
  writeFileSync(file, out)
  return import(pathToFileURL(file).href) // a bare path is refused by the ESM loader on Windows («protocol 'c:'»)
}
const { branchesOf, depthBelow, pluralOf, shortLine, subtreeOf } = await load("_tools/thread-timeline/types/thread-timeline.ts")
const { bigDayOf, soonOf, stampOf, whenOf } = await load("_tools/thread-timeline/types/when.ts")
const { NODE_H, layoutTree } = await load("_tools/flow-view/types/flow-view.ts")
rmSync(dir, { recursive: true, force: true })

let failed = 0
const check = (name, ok, got) => { if (ok) console.log(`ok - ${name}`); else { failed++; console.log(`not ok - ${name}\n  got: ${JSON.stringify(got)}`) } }

const step = (id, at, extra = {}) => ({ id, kind: "found", status: "done", at, text: id, task: null, got: null, result: null, parent: null, soon: null, ...extra })
const ui = { cronSoon: "CRON", noTime: "NO-TIME", kinds: { said: "Вы сказали", found: "Найдено", decided: "Решено", sent: "Отправлено", reply: "Ответ", reminder: "Напоминание", done: "Готово", cancelled: "Отменено" } }

// branchesOf — roots and branches, newest first; an unknown or own parent makes a root
const steps = [step("a", 100), step("b", 300), step("c", 200), step("a1", 150, { parent: "a" }), step("a2", 160, { parent: "a" }),
  step("a1x", 170, { parent: "a1" }), step("lost", 250, { parent: "nobody" }), step("self", 50, { parent: "self" })]
const { roots, kids } = branchesOf(steps)
check("roots are the steps of the chat, newest first; an unknown and an own parent make roots", roots.map((s) => s.id).join() === "b,lost,c,a,self", roots.map((s) => s.id))
check("a branch lists its steps newest first", kids.get("a")?.map((s) => s.id).join() === "a2,a1", kids.get("a")?.map((s) => s.id))
check("the happened time orders before the written one", branchesOf([step("x", 900, { happened: 10 }), step("y", 20)]).roots.map((s) => s.id).join() === "y,x")

// depthBelow / subtreeOf — the diagram's trigger and material
check("depth: none · one level · two levels", depthBelow("b", kids) === 0 && depthBelow("a1", kids) === 1 && depthBelow("a", kids) === 2, [depthBelow("b", kids), depthBelow("a1", kids), depthBelow("a", kids)])
const loop = branchesOf([step("p", 1, { parent: "q" }), step("q", 2, { parent: "p" }), step("r", 3)])
check("a loop in the data never hangs the count", depthBelow("p", loop.kids) >= 0 && depthBelow("r", loop.kids) === 0)
check("the subtree holds every step below, each once", subtreeOf("a", kids).map((s) => s.id).sort().join() === "a1,a1x,a2", subtreeOf("a", kids).map((s) => s.id))

// shortLine — the line beside the status
check("planned on the clock → the clock brings it (proactivity)", shortLine(step("p", 1, { status: "planned", soon: 99 }), ui) === "CRON")
check("planned with no clock → it has no date yet (never its kind)", shortLine(step("p", 1, { status: "planned", kind: "reminder" }), ui) === "NO-TIME")
check("in progress → the first sentence of what came back", shortLine(step("w", 1, { status: "active", got: "Готов 1 ролик из 5. Остальные к пятнице." }), ui) === "Готов 1 ролик из 5.")
const long = "Выбран второй трек из трёх, потому что он подходит по темпу и у него лицензия CC0 без ограничений"
const got = shortLine(step("d", 1, { result: long }), ui)
check("done → its result, clipped with an ellipsis at 64", got.length === 64 && got.endsWith("…"), got)
check("an unknown kind is shown as written", shortLine(step("k", 1, { kind: "zzz" }), ui) === "zzz")

// pluralOf — the card of a fork counts its branches and steps in the person's language
const ru = { one: "{n} ветка", few: "{n} ветки", many: "{n} веток", other: "{n} ветки" }
check("Russian forms by number: 1 ветка · 3 ветки · 5 веток · 21 ветка", [1, 3, 5, 21].map((n) => pluralOf(ru, n, "ru")).join() === "1 ветка,3 ветки,5 веток,21 ветка", [1, 3, 5, 21].map((n) => pluralOf(ru, n, "ru")))
check("an unknown language falls back without breaking", pluralOf({ one: "{n} step", few: "x", many: "x", other: "{n} steps" }, 2, "zz-invalid-??") === "2 steps")

// the times — the person's own clock (a fixed «now» here)
// a wall so many minutes to the east of Greenwich, as an element's useClock() answers it: the zone of this process and of the device is nobody's business (2.0.0)
const wall = (now, off) => ({ now: () => now, dayAt: (ms) => new Date(ms + off * 60_000).toISOString().slice(0, 10), say: (ms, lang, how) => new Intl.DateTimeFormat(lang, { ...how, timeZone: "UTC" }).format(ms + off * 60_000) })
const NOW = Date.UTC(2026, 11, 4, 19, 30), now = wall(NOW, 0)
const at = (y, m, d, h, mi) => Date.UTC(y, m, d, h, mi) / 1000
check("today → the minute", stampOf(at(2026, 11, 4, 14, 20), "ru", "вчера", now) === "14:20", stampOf(at(2026, 11, 4, 14, 20), "ru", "вчера", now))
check("yesterday → the word and the minute", stampOf(at(2026, 11, 3, 18, 5), "ru", "вчера", now) === "вчера 18:05", stampOf(at(2026, 11, 3, 18, 5), "ru", "вчера", now))
const dec = stampOf(at(2026, 11, 2, 11, 40), "ru", "вчера", now)
check("this year → the day, the month and the minute", /^2 дек\.? 11:40$/.test(dec), dec)
const old = stampOf(at(2025, 11, 2, 11, 40), "ru", "вчера", now)
check("an earlier year → the date with its year, no minute", /2025/.test(old) && !/11:40/.test(old), old)
check("a row's date has no minute", whenOf(at(2026, 11, 2, 11, 40), "ru", "вчера", now).includes("дек") && !whenOf(at(2026, 11, 2, 11, 40), "ru", "вчера", now).includes(":"))
check("a moment ahead names the weekday and the minute", /10:00/.test(soonOf(at(2026, 11, 5, 10, 0), "ru", now)) && /сб/.test(soonOf(at(2026, 11, 5, 10, 0), "ru", now)), soonOf(at(2026, 11, 5, 10, 0), "ru", now))
// one moment, two people: 13:00 of the 5th in Vladivostok is 22:00 of the 4th in New York
const vla = wall(NOW, 600), nyc = wall(NOW, -300), three = at(2026, 11, 5, 3, 0), near = { yesterday: "вчера", today: "сегодня", tomorrow: "завтра" }
const two = [vla, nyc].map((c) => { const b = bigDayOf(three, "ru", near, c); return `${b.day} ${b.time}` }).join(" · ")
check("the next contact is said by the wall of its person", two === "сегодня, 5 декабря 13:00 · сегодня, 4 декабря 22:00", two)
const past = [vla, nyc].map((c) => stampOf(at(2026, 11, 3, 10, 0), "ru", "вчера", c)).join(" · ")
check("«yesterday» is that wall's", past === "3 дек. 20:00 · вчера 05:00", past)

// layoutTree — a tidy tree laid left to right: every item once, a parent centred beside its children, no two boxes of one level overlap
const items = [{ id: "r", parent: null, title: "r" }, { id: "c1", parent: "r", title: "c1" }, { id: "c2", parent: "r", title: "c2" },
  { id: "g1", parent: "c1", title: "g1" }, { id: "g2", parent: "c1", title: "g2" }, { id: "x", parent: "gone", title: "x" }]
const places = layoutTree(items)
const p = Object.fromEntries(places.map((q) => [q.id, q]))
check("every item has exactly one place", places.length === items.length && new Set(places.map((q) => q.id)).size === items.length, places.map((q) => q.id))
check("depth goes across the tree; an unknown parent is a root", p.r.depth === 0 && p.c1.depth === 1 && p.g1.depth === 2 && p.x.depth === 0 && p.r.x < p.c1.x && p.c1.x < p.g1.x, places)
const mid = (id) => p[id].y + NODE_H / 2
check("a parent is centred beside its children", Math.abs(mid("r") - (mid("c1") + mid("c2")) / 2) < 0.5 && Math.abs(mid("c1") - (mid("g1") + mid("g2")) / 2) < 0.5, places)
const overlap = places.some((a) => places.some((b) => a !== b && a.depth === b.depth && Math.abs(a.y - b.y) < NODE_H))
check("no two boxes of one level overlap", !overlap, places)
check("siblings keep the order given (the oldest on top)", p.c1.y < p.c2.y && p.g1.y < p.g2.y)
const six = [{ id: "f", parent: null, title: "f" }, ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `k${i}`, parent: "f", title: "k" })), { id: "z", parent: "k2", title: "z" }]
check("a wide fork stays narrow: six branches of three levels are three boxes across", new Set(layoutTree(six).map((q) => q.x)).size === 3, layoutTree(six))
const cyc = layoutTree([{ id: "m", parent: "n", title: "m" }, { id: "n", parent: "m", title: "n" }])
check("a loop still gives every item a place", cyc.length === 2, cyc)

if (failed) { console.log(`\n${failed} failed`); process.exit(1) }
console.log("\nall passed")
