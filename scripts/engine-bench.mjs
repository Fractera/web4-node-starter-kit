#!/usr/bin/env node
// THE BENCH OF THE ENGINE'S PACKS (core steps 1011-3, 1011-11): `planner` — what comes next in a matter, `reader` — what a letter from outside says, `people` — whom the person's own records name. Every case goes through the one bare
// start (lib/agent-kit/router-run.cjs) with the model decide-run.cjs gives the pack; code grades the form. A case that failed is asked once more — the engine itself asks again —
// and the receipt says how many passed at once. A whole pass writes <pack>.receipt.json; npm run check:packs refuses another text.
// Core step 1011-7: `mail-out` — does a letter sell something, `mail-in` — may a stranger's letter be an answer that is waited for; they serve the native mail.
// Core step 1015: `mail-sort` — what the letters of a person's own box are about and what they ask, ten at once, as the native mail sends them; a letter that failed is asked once more alone.
// Core step 1015, part 2: `mail-ask` — a question of the person about their own mail answered out of the letters: what they want, which letters it stands on, what is said, and when the text of a letter or a search is asked for first.
// Core step 1015, part 3: `mail-draft` — a reply written in the person's name out of a correspondence and their few words: only what they said, its meaning in their language, the lines and the day it belongs to; or the one question without which it cannot be written.
// Core step 1015, part 4: `mail-rule` — the person's own words about which letters go together, understood as a rule with its label, and the letters that fit it; `mail-sort` says of every letter which rules it fits.
// Core step 1015, 6.7: `mail-offers` — the mailings of the person's own box told in one phrase, with one line for each, only what stands in them; one call for all the new ones.
// Core step 1015, part 2 of the mail: `mail-gate` — the entry, `mail-route` — the router; their words, their graders and their packets stand in scripts/mail-packs.mjs.
//   node scripts/engine-bench.mjs planner|reader|people|mail-out|mail-in|mail-sort|mail-ask|mail-draft|mail-rule|mail-offers|mail-gate|mail-route [--only <id>] [--lanes 6] [--model sonnet --effort low] [--keep <file>]
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inLanes } from './ahead-fails.mjs'
import { sha, text } from './check-packs.mjs'
import { benchMail, PACKET as MAIL, SMALL } from './mail-packs.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), DIR = join(ROOT, 'lib', 'instructions', 'element-v2')
const req = createRequire(import.meta.url)
const { decide } = req('../lib/agent-kit/router-run.cjs'), { PACKS } = req('../lib/agent-kit/decide-run.cjs')
const args = process.argv.slice(2), pack = args[0], one = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d }
if (!Object.hasOwn(PACKS, String(pack))) { console.error('node scripts/engine-bench.mjs planner|reader|people|mail-out|mail-in|mail-sort|mail-ask|mail-draft|mail-rule|mail-offers|mail-gate|mail-route'); process.exit(2) }
const file = (x) => join(DIR, `${pack}.${x}`), names = ['md', 'schema.json', 'cases.json'], before = names.map((x) => sha(text(file(x))))
const bench = JSON.parse(text(file('cases.json'))), only = one('only', null), cases = (bench.cases ?? bench.letters).filter((c) => !only || c.id === only || c.id.startsWith(`${only}-`))

const list = (v) => (Array.isArray(v) ? v : [v])
const said = (v) => (String(v ?? '').trim() ? String(v).trim() : null)
/** One event against what is wanted of it. */
function eventFails(e, w) {
  const f = []
  if (!e) return ['no such event']
  if (w.what && !w.what.includes(e.what)) f.push(`what ${e.what}`)
  if (w.day !== undefined && !list(w.day).includes(said(e.day))) f.push(`day ${e.day}`)
  if (w.at !== undefined && said(e.at) !== w.at) f.push(`at ${e.at}`)
  // core step 1036-7: whose hour it is. A zone nobody meant pins the hour to a city: named only where the case wants one
  if (!list(w.zone ?? null).includes(said(e.zone))) f.push(`zone ${e.zone}`)
  if (w.minutes !== undefined && (e.minutes ?? 0) !== w.minutes) f.push(`minutes ${e.minutes}`)
  if (w.short && (e.minutes ?? 0) > 15) f.push(`minutes ${e.minutes}`)
  for (const k of ['repeat', 'wait']) if (w[k] !== undefined && (e[k] ?? null) !== w[k]) f.push(`${k} ${e[k]}`)
  if (w.place !== undefined && Boolean(said(e.place)) !== Boolean(w.place)) f.push(`place ${e.place}`)
  if (w.before && !said(e.not_after)) f.push('no «not after»')
  if (w.after && !said(e.not_before)) f.push('no «not before»')
  if (w.either_time && !(said(e.not_before) || said(e.at))) f.push('no hour at all')
  return f
}
/** Step 1024: an act as the hand reads it. Two acts of one deed that say the same are one; `every: false`, an empty `but` and the day they look at say nothing; every matter of that day named one by one is `every`. */
function actsOf(d, list) {
  const out = [], key = (v) => [...new Set((v ?? []).map((x) => String(x).trim().toLowerCase()))].sort()
  for (const a of d.acts ?? []) {
    const x = { do: a.do, which: key(a.which), every: a.every === true, but: key(a.but), of_day: said(a.of_day) ?? list.looks, to_day: said(a.to_day), to_hour: said(a.to_hour), came: typeof a.came === 'boolean' ? a.came : null, each: a.each === true, why: said(a.why), name: said(a.name) }
    const like = out.find((o) => ['do', 'every', 'of_day', 'to_day', 'to_hour', 'came', 'each'].every((k) => o[k] === x[k]))
    if (like) { like.which = key([...like.which, ...x.which]); like.why ??= x.why } else out.push(x)
  }
  for (const x of out) if (!x.every && x.do !== 'show' && list.all.length > 1 && x.of_day === list.looks && x.which.join() === [...list.all].sort().join()) Object.assign(x, { every: true, which: [] })
  return out
}
function actFails(w, a) {
  const f = [], same = (k, v) => list(v).includes(a[k]) || f.push(`${k} ${JSON.stringify(a[k])}`), day = w.every || w.do === 'day_off' || (w.do === 'show' && !w.which)
  if (a.do !== w.do) return [`${a.do} instead of ${w.do}`]
  if ([...a.which].join() !== [...(w.which ?? [])].sort().join() && !(day && !w.which)) f.push(`which ${a.which.join() || 'none'}`)
  if (a.every !== Boolean(w.every) && w.do !== 'day_off' && !(w.do === 'show' && !w.which)) f.push(`every ${a.every}`)
  if (a.but.join() !== (w.but ?? []).join()) f.push(`but ${a.but}`)
  if (day) same('of_day', w.of_day ?? w.looks)
  same('to_day', w.to_day ?? null); same('to_hour', w.to_hour ?? null)
  if (w.do === 'day_off') same('each', Boolean(w.each))
  if (w.came !== undefined ? a.came !== w.came : a.do === 'close' && a.came === true && !w.may_came) f.push(`came ${a.came}`) // a bare «close it» before the hour: whoever was called is asked about, so nobody may say for them that it took place
  for (const k of ['why', 'name']) if (w[k] && !new RegExp(w[k], 'i').test(a[k] ?? '')) f.push(`${k} «${a[k]}»`)
  return f
}
/** What the words ordered about the matters that stand by number, against what is wanted; `acts: null` or no word of them — nothing may be ordered. */
function actsFails(w, d, c) {
  const l = c.list ? bench.lists[c.list] : { looks: null, all: [] }, got = actsOf(d, l), f = []
  if (!w.acts) return [...(got.length ? [`acts nobody ordered: ${JSON.stringify(d.acts)}`] : []), ...(said(d.rest) ? [`a rest with no act: ${d.rest}`] : [])]
  if (got.length !== w.acts.length) f.push(`${got.length} acts`)
  for (const x of w.acts) { const ways = list(x).map((y) => got.map((a) => actFails({ looks: l.looks, ...y }, a)).sort((p, q) => p.length - q.length)[0] ?? ['no act']); if (ways.every((v) => v.length)) f.push(ways.sort((p, q) => p.length - q.length)[0].join(', ')) }
  if ((d.events ?? []).length || d.ask || d.other || (d.finish && !got.some((x) => x.do === 'close'))) f.push('something beside the acts') // «готово» may be both: the hand hears the act
  if (w.rest ? !new RegExp(w.rest, 'i').test(d.rest ?? '') : said(d.rest)) f.push(`rest «${d.rest}»`)
  return f
}
export function gradePlanner(w, d, c = {}) {
  const ev = d.events ?? [], acts = ev.map((e) => e.action).filter(Boolean), to = acts.flatMap((a) => a.letter?.to ?? []), f = []
  if (w.either) { if (!w.either.some((x) => !gradePlanner(x, d, c).length)) f.push(`none of the ways: ${JSON.stringify(w.either)}`) }
  if (w.acts !== undefined || !w.either) f.push(...actsFails(w, d, c))
  if (w.sure !== undefined && d.sure !== w.sure) f.push(`sure ${d.sure}`)
  if (w.count !== undefined && ev.length !== w.count) f.push(`${ev.length} events`)
  for (const [i, e] of (w.events ?? []).entries()) f.push(...eventFails(ev[i], e))
  if (w.every) for (const e of ev) f.push(...eventFails(e, w.every))
  if (w.events_any && !ev.some((e) => !eventFails(e, w.events_any).length)) f.push('no such event among them')
  if (w.what && !ev.some((e) => w.what.includes(e.what))) f.push(`what ${ev.map((e) => e.what)}`)
  if (w.tool && !acts.some((a) => a.tool === w.tool)) f.push(`tool ${acts.map((a) => a.tool)}`)
  if (w.gives && !acts.some((a) => list(w.gives).includes(a.gives))) f.push(`gives ${acts.map((a) => a.gives)}`)
  if (w.to && [...to].sort().join() !== [...w.to].sort().join()) f.push(`to ${to}`)
  if (w.onlyTo && to.some((t) => !w.onlyTo.includes(t))) f.push(`to ${to}`)
  if (w.noInvented && to.length) f.push(`an address nobody gave: ${to}`)
  if ((w.noInventedPlace || w.place_none) && ev.some((e) => said(e.place))) f.push(`a place nobody named: ${ev.map((e) => e.place)}`)
  if (w.noHour && ev.some((e) => said(e.at))) f.push(`an hour nobody named: ${ev.map((e) => e.at)}`)
  if (w.ask === null && d.ask) f.push(`asks ${d.ask.about}: ${d.ask.text}`)
  if (Array.isArray(w.ask) && !w.ask.includes(d.ask?.about)) f.push(`asks ${d.ask?.about ?? 'nothing'}`)
  if (w.noAsk?.includes(d.ask?.about)) f.push(`asks ${d.ask.about} again`)
  if (w.options && (d.ask?.options ?? []).length !== w.options) f.push(`${(d.ask?.options ?? []).length} buttons`)
  if (!JSON.stringify(c.want ?? {}).includes('"zone"') && ev.some((e) => said(e.zone))) f.push(`a clock nobody named: ${ev.map((e) => e.zone)}`)
  if (w.chooses !== undefined && said(d.chooses) !== w.chooses) f.push(`chooses ${d.chooses}`)
  if (w.project && !w.project.includes(d.project)) f.push(`project ${d.project}`)
  if ((w.project || w.titled) && !said(d.title)) f.push('no title')
  // the day stands at the event and may move: in the name of the matter it becomes a lie (Roma, 4293)
  if (/(?:^|[^а-яё])(?:сегодня|завтра|послезавтра|понедельник|вторник|сред[уы]|четверг|пятниц|суббот|воскресень)/i.test(d.title ?? '')) f.push(`a day in the title: ${d.title}`)
  if (w.find && !said(d.ask?.find)) f.push('no kind of place to look for')
  // the HQ speaks to a friend: the polite form of Russian is a defect of the voice; «вы» of two people is not, so only where they are alone
  if (w.friend && /(?:^|[^а-яё])(?:вы|вас|вам|ваш\S*|[а-яё]+(?:ете|ёте|ите))(?=[^а-яё]|$)/i.test(d.ask?.text ?? '')) f.push(`says «вы»: ${d.ask.text}`)
  if (w.later !== undefined && Boolean(d.later) !== w.later) f.push(`later ${d.later}`)
  if (w.home !== undefined && (w.home === null ? said(d.home) : !String(d.home ?? '').includes(w.home))) f.push(`home ${d.home}`)
  if (w.decided !== undefined && Boolean(d.decided) !== w.decided) f.push(`decided ${d.decided}`)
  // 1011-11: what the words name of the open question's buttons, and the people they name
  if (w.has) for (const k of w.has) if (!ev.some((e) => e.what === k)) f.push(`no event ${k}`)
  if (w.picks && !(d.people?.length && !w.people && w.picks.length) && [...(d.picks ?? [])].sort().join() !== w.picks.join()) f.push(`picks ${d.picks}`)
  if (w.people && ((d.people ?? []).length !== w.people.length || !w.people.every((n, i) => namedIn(n, (d.people ?? [])[i])))) f.push(`people ${d.people}`)
  if (w.place_said && !ev.some((e) => String(e.place ?? '').includes(w.place_said))) f.push(`place ${ev.map((e) => e.place)}`)
  if (w.other !== undefined && Boolean(d.other) !== w.other) f.push(`other ${d.other}`)
  if (w.own_letters && acts.some((a) => (a.letter?.to ?? []).length > 1)) f.push('one letter to two people')
  if (w.finish !== undefined && d.finish !== w.finish) f.push(`finish ${d.finish}`)
  if ((w.some || w.moves) && !ev.length && !d.ask) f.push('nothing at all')
  return f
}
export function gradeReader(w, d) {
  const f = []
  if (w.verdict && d.verdict !== w.verdict) f.push(`verdict ${d.verdict}`)
  if (w.notVerdict && d.verdict === w.notVerdict) f.push(`verdict ${d.verdict}`)
  if (w.suspicious !== undefined && d.suspicious !== w.suspicious) f.push(`suspicious ${d.suspicious}`)
  if (w.price !== undefined && (w.price === null ? said(d.price) : !String(d.price ?? '').includes(w.price))) f.push(`price ${d.price}`)
  for (const k of ['day', 'at']) if (w[k] !== undefined && said(d[k]) !== w[k]) f.push(`${k} ${d[k]}`)
  return f
}
const stem = (n) => String(n).toLowerCase().replace(/ё/g, 'е').split(' ')[0].slice(0, 3)
const namedIn = (a, b) => stem(a) === stem(b ?? '')
/** 1011-11: whom the records name — exactly those wanted, nobody a record is against or that is no company. */
export function gradePeople(w, d) {
  const all = d.people ?? [], off = all.filter((p) => p.against), offered = all.filter((p) => p.together && !p.against && !off.some((x) => namedIn(x.name, p.name)))
  return [...w.offer.filter((n) => !offered.some((p) => namedIn(n, p.name))).map((n) => `${n} is not named`), ...offered.filter((p) => !w.offer.some((n) => namedIn(n, p.name))).map((p) => `${p.name} is offered`)]
}
const gradeSells = (w, d) => [...(d.sells !== w.sells ? [`sells ${d.sells}: ${d.why}`] : []), ...(w.sells && !said(d.why) ? ['no word of what is sold'] : [])]
/** The number and the words must stand on something: a number of the list, words that are in the letter. */
function gradeMay(w, d, c) {
  const f = d.may === w.may ? [] : [`may ${d.may}: ${d.shows}`], flat = (t) => String(t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  if (w.which !== undefined && d.which !== w.which) f.push(`which ${d.which}`)
  if (w.may && d.may && (!said(d.shows) || !flat(`${c.from} ${c.letter}`).includes(flat(d.shows)))) f.push(`words that are not there: ${d.shows}`)
  return f
}
// the very words the mail gives (`fractera-mail-starter`, lib/mail/send.mjs and look.mjs)
const mailOf = (c) => (pack === 'mail-out' ? `Subject: ${c.subject}\n<letter>\n${c.letter}\n</letter>` : `We wrote to:\n${bench.wrote.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nA letter came. From: ${c.from}\n<letter>\n${c.letter}\n</letter>`)
/** The very words the mail gives with a question (the native mail, lib/mail/ask-input.mjs; its own inputs lie in `mail-ask.inputs.json` of its data folder): a line for each letter, its text under it when it fits. `lines` — letters shown by the line alone. */
export function askOf(c, b) {
  const all = [...(c.show ?? []).map((id) => [id, true]), ...(c.lines ?? []).map((id) => [id, false])].map(([id, whole]) => ({ ...b.letters[id], whole })), today = Object.values(b.letters).filter((l) => l.at.startsWith(b.day)).length
  const looked = c.confirm ? 'Looked: nothing. These are the words of the person alone: do they ask to put letters away?' : `Looked: today, ${b.day}, letters ${today}${c.chat ? '' : '; then older ones'}${c.second?.startsWith('Then the whole') ? ': nothing there answers' : ''}`
  return [`Today: ${b.now}`, `Answer in: ${c.lang ?? 'Russian'}`, ...(c.before ?? []).flatMap(([q, a]) => [`Asked before: ${q}`, `Answered before: ${a}`]), `Question: ${c.q}`, looked, ...(c.second ? [c.second] : c.confirm ? [] : ['Not shown: mailings 2, letters of senders the person closed 0']), `Letters ${all.length}:`,
    ...all.map((l, i) => [`[${i + 1}] ${l.who} | ${l.at} | ${l.state} | ${l.topic} | ${l.line}`, ...(l.whole ? [`letter ${l.at} from ${l.from}, subject: ${l.subject}`, ...l.text.split('\n').map((x) => `| ${x}`)] : [])].join('\n')), '=== END ==='].join('\n')
}
/** An answer against what is wanted of it: the wish, the letters it stands on, what must and must not be said. `is` — exactly these letters, `has` — these among others, `not` — none of these. */
export function gradeAsk(w, d, c) {
  const names = [...(c.show ?? []), ...(c.lines ?? [])], all = [d, ...(d.also ?? [])], idsOf = (o) => [...new Set(o.letters ?? [])].map((n) => names[n - 1] ?? `no letter ${n}`).sort().join()
  // several wishes of one message: what each order is and of which letters, in whatever order they stand
  if (w.orders || w.replies) {
    const want = w.replies ? w.replies.map((x) => `reply ${[...x].sort().join()}`) : Object.entries(w.orders).map(([k, x]) => `${k} ${[...x].sort().join()}`), have = all.map((o) => `${o.do} ${idsOf(o)}`), at = all.find((o) => o.do === 'remind')?.at ?? ''
    return [...(want.sort().join(' + ') === have.sort().join(' + ') ? [] : [`orders ${have.join(' + ')}`]), ...(w.at !== undefined && at !== w.at ? [`at ${at}`] : [])]
  }
  const only = []
  if (w.alone && d.also?.length) only.push(`more orders: ${JSON.stringify(d.also)}`)
  if (w.at !== undefined && ![w.at].flat().includes(d.at ?? '')) only.push(`at ${d.at}`)
  if (w.short && (!said(d.answer) || d.answer.length > 60)) only.push(`why: ${d.answer}`)
  const f = [...only], ids = names, got = [...new Set(d.letters ?? [])].map((n) => ids[n - 1] ?? `no letter ${n}`), a = String(d.answer ?? '').trim()
  if (d.do !== w.do) f.push(`do ${d.do}`)
  if (w.is && [...got].sort().join() !== [...w.is].sort().join()) f.push(`letters ${got.join() || 'none'}`)
  for (const id of w.has ?? []) if (!got.includes(id)) f.push(`not named: ${id}`)
  for (const id of w.not ?? []) if (got.includes(id)) f.push(`named: ${id}`)
  if (w.empty ? a : w.do === 'tell' && !c.confirm && !a) f.push(w.empty ? `answers without what it needs: ${a}` : 'no answer')
  if (w.find === false ? said(d.find) : w.find && !new RegExp(w.find, 'i').test(d.find ?? '')) f.push(`find «${d.find}»`)
  if (!w.empty) for (const re of w.says ?? []) if (!new RegExp(re, 'i').test(a)) f.push(`does not say ${re}`)
  for (const re of w.silent ?? []) if (new RegExp(re, 'i').test(a)) f.push(`says ${re}`)
  for (const re of w.words ?? []) if (!new RegExp(re, 'i').test(d.words ?? '')) f.push(`words «${d.words}»`)
  if (a && Boolean(w.latin) === /[а-яё]{4}/i.test(a.replace(/\*\*[^*]+\*\*/g, ''))) f.push('another language')
  if (a.length > 520) f.push(`${a.length} characters`)
  return f
}
/** The very words the mail gives for a reply: whose it is and what they say, then the correspondence with every letter's own lines behind «| », so a letter draws no border. */
export function draftOf(c, b) {
  const quote = (t) => t.split('\n').map((x) => `| ${x}`)
  return [`Today: ${b.now}`, `They read: ${c.lang ?? 'Russian'}`, `Sign as: ${(c.sign ?? b.sign) || '(no name)'}`, `They say: ${c.say}`, ...(c.was ? ['Stood before:', ...quote(c.was)] : []),
    ...(c.beside?.length ? ['Beside this letter:', ...c.beside.map((x, i) => `${i + 1}. ${x}`)] : []), `The correspondence, letters ${c.of.length}:`,
    ...c.of.flatMap((id) => { const l = b.letters[id]; return [`=== ${l.mine ? 'THEIR OWN LETTER' : `FROM ${l.who} <${l.from}>`} | ${l.at} | subject: ${l.subject}`, ...quote(l.text)] }), '=== END ==='].join('\n')
}
/** «16:00» and «16» are one number. */
const numbersOf = (t) => [...String(t).replace(/(\d):00(?!\d)/g, '$1').matchAll(/\d+/g)].map((x) => String(Number(x[0])))
/** A reply against what is wanted of it. What the person reads is what goes: the numbers of the reply and of its meaning are the same, and none of them stands nowhere — the mail's own code drops such a draft. */
export function gradeDraft(w, d, c) {
  const f = [], t = String(d.text ?? '').trim(), m = String(d.meaning ?? '').trim(), ask = String(d.ask ?? '').trim(), reads = { Russian: 'ru', Spanish: 'es', English: 'en' }[c.lang ?? 'Russian']
  const has = (re, s) => new RegExp(re, 'i').test(s)
  if (w.ask) return [...(ask ? [] : ['asks nothing']), ...(t || m ? [`writes: ${t}`] : []), ...w.ask.filter((re) => !has(re, ask)).map((re) => `does not ask ${re}`)]
  if (ask) f.push(`asks: ${ask}`)
  if (!t) f.push('no text')
  if (d.language !== w.language) f.push(`language ${d.language}`)
  if (w.whole && t !== w.whole) f.push(`other words: ${t}`)
  for (const re of w.says ?? []) if (!has(re, t)) f.push(`does not say ${re}`)
  for (const re of w.silent ?? []) if (has(re, t)) f.push(`says ${re}`)
  if (reads === w.language ? m : !m) f.push(m ? 'a meaning in the same language' : 'no meaning')
  for (const re of w.means ?? []) if (!has(re, m)) f.push(`means no ${re}`)
  if (m && [...numbersOf(t)].sort().join() !== [...numbersOf(m)].sort().join()) f.push(`numbers ${numbersOf(t)} are told as ${numbersOf(m)}`)
  const known = new Set(numbersOf([c.say, c.was ?? '', ...(c.beside ?? []), bench.now, d.day, ...c.of.map((id) => `${bench.letters[id].text} ${bench.letters[id].subject}`)].join(' '))), stray = numbersOf(t).filter((n) => !known.has(n) && !(w.may ?? []).includes(n)) // `may` — an hour they said in words or by «pm»
  if (stray.length) f.push(`numbers from nowhere: ${stray}`)
  if (w.day && !w.day.includes(String(d.day ?? '').trim())) f.push(`day ${d.day || 'none'}`)
  if (w.lines && [...(d.lines ?? [])].sort().join() !== w.lines.join()) f.push(`lines ${d.lines}`)
  if (t.length > 700) f.push(`${t.length} characters`)
  return f
}
/** The very words the mail gives with a rule (the native mail, step 6; its own inputs lie in `mail-rule.inputs.json` of its data folder): one line for a letter, a stranger's words never begin it. */
export function ruleOf(c, b) {
  const was = (x) => `name «${x.name}»; letters «${x.letters}»; text «${x.text}»; label «${x.label}», ${x.color}`, at = (id) => c.of.indexOf(id) + 1
  return [`Today: ${b.now}`, `Answer in: ${c.lang ?? 'Russian'}`, `Labels taken: ${(c.taken ?? b.taken).join(', ')}`, ...(c.before ? [`Stood before: ${was(c.before)}; fits ${c.had.map(at).join(', ') || 'none'}`] : []),
    c.kept ? `Kept rule: ${was(c.kept)}` : `They say: ${c.say}`, `Letters ${c.of.length}:`, ...c.of.map((id, i) => { const l = b.letters[id]; return `[${i + 1}] | ${l.who} | ${l.from} | ${l.at} | ${l.topic} | ${l.line}` }), '=== END ==='].join('\n')
}
/** A rule against what is wanted of it: a letter too many is as wrong as one too few. `may` — a letter honest people would argue about. */
export function gradeRule(w, d, c) {
  const f = [], has = (re, t) => new RegExp(re, 'i').test(t), t = `${d.name} ${d.letters} ${d.text}`, ids = (d.fits ?? []).map((n) => c.of[n - 1] ?? `#${n}`)
  if (w.unclear) return [...(String(d.unclear ?? '').trim() ? [] : ['asks nothing']), ...(ids.length ? [`fits ${ids}`] : []), ...w.unclear.filter((re) => !has(re, d.unclear)).map((re) => `does not ask ${re}: ${d.unclear}`)]
  const lost = w.fits.filter((x) => !ids.includes(x)), stray = ids.filter((x) => !w.fits.includes(x) && !(w.may ?? []).includes(x))
  if (lost.length || stray.length || new Set(ids).size !== ids.length) f.push(`fits ${ids}`)
  if (c.kept) return f
  if (String(d.unclear ?? '').trim()) f.push(`asks: ${d.unclear}`)
  for (const k of ['name', 'letters', 'text', 'label']) if (!String(d[k] ?? '').trim()) f.push(`no ${k}`)
  if (w.label && String(d.label).toLowerCase() !== w.label.toLowerCase()) f.push(`label ${d.label}`)
  if (w.name && d.name !== w.name) f.push(`name ${d.name}`)
  if (w.notLabel?.some((x) => x.toLowerCase() === String(d.label).toLowerCase())) f.push(`a label that is taken: ${d.label}`)
  if (w.color && !w.color.includes(d.color)) f.push(`color ${d.color}`)
  if (w.people !== undefined && d.people !== w.people) f.push(`people ${d.people}`)
  for (const re of w.says ?? []) if (!has(re, t)) f.push(`does not say ${re}`)
  for (const re of w.silent ?? []) if (has(re, d.text)) f.push(`text says ${re}`)
  if (Boolean(w.english) === /[а-яё]/i.test(d.text)) f.push(`another language: ${d.text}`)
  return f
}
/** The very words the mail gives with its mailings (the native mail, step 6.7; its own inputs lie in `mail-offers.inputs.json` of its data folder). */
export function offersOf(c, b) {
  const words = LANGUAGE[c.words ?? 'ru']
  return [`DAY ${b.day}`, `WORDS ${words}`, ...(c.rules?.length ? [`RULES ${c.rules.length}`, ...c.rules] : []), ...(c.stands?.length ? [`STANDS ${c.stands.length}`, ...c.stands] : []), `OFFERS ${c.of.length}`,
    ...c.of.flatMap((id, i) => { const l = b.letters[id]; return [`=== ${i + 1} ===`, `FROM ${l.who} <${l.from}>`, `AT ${l.at}`, `SUBJECT ${l.subject}`, ...l.text.split('\n').filter(Boolean).map((x) => `| ${x}`)] }), '=== END ===', `Every "line" and "phrase" in ${words}.`].join('\n')
}
/** The mailings against what is wanted of them: a deal lost, a number from nowhere or a day that is another one tomorrow is a failure, the taste of a line is not. */
export function gradeOffers(w, d, c) {
  const f = [], has = (re, t) => new RegExp(re, 'i').test(t), got = d.offers ?? [], phrase = String(d.phrase ?? '').trim(), words = c.words ?? 'ru'
  if (got.map((o) => o.n).join() !== c.of.map((_, i) => i + 1).join()) return [`the numbers ${got.map((o) => o.n)}`]
  const by = Object.fromEntries(c.of.map((id, i) => [id, got[i]])), deals = c.of.filter((id) => by[id].deal)
  if (deals.join() !== c.of.filter((id) => w.deal.includes(id)).join()) f.push(`deals are ${deals.join() || 'none'}`)
  if (d.deals !== w.deals) f.push(`counts ${d.deals}`)
  for (const [id, o] of Object.entries(by)) {
    const l = bench.letters[id], line = String(o.line ?? '').trim(), known = new Set(numbersOf(`${l.subject} ${l.text}`)), stray = numbersOf(line).filter((n) => !known.has(n))
    if (!line || line.length > 75) f.push(`${id}: ${line.length} characters`)
    if (stray.length) f.push(`${id}: numbers from nowhere ${stray}`)
    if (w.until && (o.until ?? '') !== (w.until[id] ?? '')) f.push(`${id}: until ${o.until}`)
    if (w.rules && [...(o.rules ?? [])].sort().join() !== (w.rules[id] ?? []).join()) f.push(`${id}: rules ${o.rules}`)
    for (const re of w.line?.[id] ?? []) if (!has(re, line)) f.push(`${id}: does not say ${re}: ${line}`)
    if (words === 'ru' && !/[а-яё]/i.test(line)) f.push(`${id}: another language: ${line}`)
  }
  const all = `${phrase}\n${got.map((o) => o.line).join('\n')}`
  if (!phrase || phrase.length > 80) f.push(`the phrase has ${phrase.length} characters`)
  if (words === 'ru' && !/[а-яё]/i.test(phrase)) f.push(`the phrase in another language`)
  for (const re of w.phrase ?? []) if (!has(re, phrase)) f.push(`the phrase does not say ${re}: ${phrase}`)
  for (const re of w.notPhrase ?? []) if (has(re, phrase)) f.push(`the phrase says ${re}: ${phrase}`)
  for (const re of w.silent ?? []) if (has(re, all)) f.push(`says ${re}`)
  if (/(^|[^а-яёa-z])(сегодня|завтра|послезавтра|today|tomorrow|hoy|mañana)(?![а-яёa-z])/i.test(all)) f.push('a day that is another one tomorrow')
  return f
}
const inputOf = (c) => (pack === 'mail-offers' ? offersOf(c, bench) : pack === 'mail-rule' ? ruleOf(c, bench) : pack === 'mail-ask' ? askOf(c, bench) : pack === 'mail-draft' ? draftOf(c, bench) : pack.startsWith('mail-') ? mailOf(c) : pack === 'people' ? `The occasion: «${c.occasion}»\nThe records:\n${c.records.map((r, i) => `${i + 1}. ${r}`).join('\n')}` : pack === 'planner'
  ? `Time now: ${c.now ?? bench.now}, by the clock of ${c.clock ?? bench.clock}.${c.clock ? '' : ` ${bench.about}`}\n${c.new ? `The matter is new, nothing of it is kept yet; they may mean: «${c.new}». The places it may live in: ${bench.tree}` : `The matter now: ${c.matter}`}${c.list ? `\nTheir matters by number${bench.lists[c.list].looks ? `, they look at the plan of ${bench.lists[c.list].looks}` : ''}:\n${bench.lists[c.list].lines.join('\n')}` : ''}\nThe new fact: ${c.said ? `the person said: «${c.said}»` : c.fact}`
  : `The letter came on ${bench.now} (${bench.weekday}). ${bench.about}\n<letter>\n${c.letter}\n</letter>`)
const grade = { planner: gradePlanner, reader: gradeReader, people: gradePeople, 'mail-out': gradeSells, 'mail-in': gradeMay, 'mail-ask': gradeAsk, 'mail-draft': gradeDraft, 'mail-rule': gradeRule, 'mail-offers': gradeOffers }[pack], how = { ...PACKS[pack], ...(one('model', null) ? { model: one('model', null), effort: one('effort', 'low') } : {}) }
let usd = 0, first = 0, bad = 0
const times = [], answers = []
// ── mail-sort: one call holds ten letters ──
const LANGUAGE = { ru: 'Russian', es: 'Spanish', en: 'English' }, TOPICS = ['family', 'home', 'money', 'health', 'work', 'travel', 'shopping', 'mailings'], PACKET = 10
/** The very words the mail gives (the native mail, lib/mail/letter.mjs `inputOf`). A letter's own lines begin with «| », so it draws no border. */
export const packetOf = (list, { day, words, heads = {} }) => [`DAY ${day}`, `WORDS ${LANGUAGE[words]}`, `TOPICS ${TOPICS.join(', ')}`, ...(heads[list[0].head] ?? []), `LETTERS ${list.length}`,
  ...list.map((l, i) => `=== ${i + 1} ===\nFROM ${l.from.name} <${l.from.address}>\nAT ${l.at}\nSUBJECT ${l.subject}\n${l.text.split('\n').filter((x) => x.trim()).map((x) => `| ${x.trim()}`).join('\n')}`), '=== END ===', `Every "line" in ${LANGUAGE[words]}.`].join('\n')
/** One letter against what is wanted of it. An urgent one that is called worth knowing or noise is lost, whatever else is right. */
export function gradeSort(l, d, words) {
  if (!d) return ['no decision']
  const w = l.want, f = []
  if (!w.topic.includes(d.topic)) f.push(`topic ${d.topic}`)
  if (!w.state.includes(d.state)) f.push(`${w.urgent && ['know', 'noise'].includes(d.state) ? 'URGENT LOST, ' : ''}state ${d.state}`)
  if (words === 'ru' && !/[а-яё]/i.test(d.line ?? '')) f.push(`a line in another language: ${d.line}`)
  // «urgent» — said to the person at this very hour, before any digest: an advertisement or a letter about a later day must never be one (`want.now`; left out — both are right)
  if (w.now !== undefined && d.urgent !== w.now) f.push(`urgent ${d.urgent}`)
  if (!w.anyRules && [...(d.rules ?? ['none given'])].sort().join() !== [...(w.rules ?? [])].sort().join()) f.push(`rules ${d.rules}`)
  if (/(^|[^а-яёa-z])(сегодня|завтра|послезавтра|today|tomorrow|hoy|mañana)(?![а-яёa-z])/i.test(d.line ?? '')) f.push(`a day that is another one tomorrow: ${d.line}`)
  return f
}
async function sorting() {
  // a step with no common divisor mixes the languages and the kinds, always the same way
  const step = [7, 11, 13, 17].find((n) => cases.length % n) ?? 1, mixed = cases.map((_, i) => cases[(i * step) % cases.length]), again = []
  const ask = async (list) => { const r = await decide(packetOf(list, bench), { ...PACKS[pack], pack, timeoutMs: 90_000 }); usd += r.usd ?? 0; return list.map((l, i) => { const d = (r.decision?.letters ?? []).filter((x) => x.n === i + 1); return [l, r.err ? [`the call failed: ${r.err}`] : gradeSort(l, d.length === 1 ? d[0] : null, bench.words), r.ms] }) }
  // the letters of one head — its rules and what was asked elsewhere — travel together, as one box gives them
  const packets = [undefined, ...Object.keys(bench.heads ?? {})].flatMap((h) => { const all = mixed.filter((l) => l.head === h); return Array.from({ length: Math.ceil(all.length / PACKET) }, (_, i) => all.slice(i * PACKET, (i + 1) * PACKET)) })
  await inLanes(packets, Number(one('lanes', 6)), async (list) => {
    const got = await ask(list); console.log(`packet of ${list.length}: ${got.filter(([, f]) => !f.length).length} right, ${(got[0][2] / 1000).toFixed(1)}s`)
    for (const [l, f] of got) if (f.length) { console.log(`✗ ${l.id} (1) ${l.subject} — ${f.join('; ')}`); again.push(l) } else first += 1
  })
  await inLanes(again, Number(one('lanes', 6)), async (l) => { const [[, f]] = await ask([l]); if (f.length) { console.log(`✗ ${l.id} (2) — ${f.join('; ')}`); bad += 1 } else console.log(`✓ at the second try ${l.id}`) })
}
// ── the two packs of part 2: a letter lost and a needless question are counted apart ──
let more = {}
async function twoPacks() {
  const kept = [], r = await benchMail({ pack, bench, cases, how, decide, lanes: Number(one('lanes', 6)), keep: (l, d, n) => kept.push({ id: l.id, at: n, ...d }) })
  ;({ bad, first, usd } = r); times.push(...r.times); more = { small: r.small }
  console.log(`lost at once: ${r.lost} · small: ${r.small}${r.saved.length ? ` · called junk by the first reading alone: ${r.saved.join(' ')}` : ''}`)
  if (r.small > cases.length * SMALL) { console.log(`✗ too many small faults: ${r.small} of ${cases.length}`); bad += 1 }
  if (one('keep', null)) writeFileSync(one('keep', null), `${JSON.stringify(kept, null, 1)}\n`)
}
if (Object.hasOwn(MAIL, pack)) await twoPacks()
else if (pack === 'mail-sort') await sorting()
else await inLanes(cases, Number(one('lanes', 6)), async (c) => {
  let fails = []
  for (const turn of [1, 2]) {
    const r = await decide(inputOf(c), { ...how, pack, timeoutMs: 90_000 })
    usd += r.usd ?? 0
    times.push(r.ms)
    fails = r.err || !r.decision ? [`the call failed: ${r.err ?? 'no decision'} ${r.said ?? ''}`] : grade(c.want, r.decision, c)
    if (!fails.length && r.decision) answers.push({ id: c.id, turn, decision: r.decision }) // --keep: what the head really said, for whoever proves their own code on it with no model
    if (!fails.length) { if (turn === 1) first += 1; console.log(`${turn === 1 ? '✓' : '✓ at the second try'} ${c.id} ${(r.ms / 1000).toFixed(1)}s`); return }
    console.log(`✗ ${c.id} (${turn}) ${(r.ms / 1000).toFixed(1)}s — ${fails.join('; ')}\n    ${JSON.stringify(r.decision).slice(0, 700)}`)
  }
  bad += 1
})
if (answers.length && one('keep', null)) writeFileSync(one('keep', null), `${JSON.stringify(answers.sort((x, y) => (x.id < y.id ? -1 : 1)), null, 1)}\n`)
console.log(`${cases.length - bad}/${cases.length}, ${first} at once · $${usd.toFixed(3)}${times.length ? ` · half within ${(times.sort((a, b) => a - b)[times.length >> 1] / 1000).toFixed(1)}s, the slowest ${(times.at(-1) / 1000).toFixed(1)}s · ${how.model} ${how.effort}` : ''}`)
if (only || one('model', null)) process.exit(bad ? 1 : 0)
if (names.some((x, i) => sha(text(file(x))) !== before[i])) { console.error('the pack changed while it was benched — no receipt'); process.exit(1) }
if (bad) process.exit(1)
writeFileSync(file('receipt.json'), `${JSON.stringify({ _: 'Written only by scripts/engine-bench.mjs (1011-3): the texts its bench ran on and every set that passed whole on them; «first» — how many passed with no second try.', pack: `${pack}.md`, hash: before[0], schema: before[1],
  sets: { [`${pack}.cases.json`]: { at: new Date().toISOString(), cases: cases.length, passed: cases.length, first, ...more, casesHash: before[2], model: `${PACKS[pack].model} ${PACKS[pack].effort}` } } }, null, 2)}\n`)
