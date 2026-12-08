// @api the Pult's «Система»: the last measurement of this computer, its memory by element, the element's data card (core step 932-4)
// «СИСТЕМА» IN THE PULT (node step 932-4). Roma, 2026-12-08, Telegram 4600: «карточку этот компьютер мониторинг системы … сколько всего
// … памяти и сколько из неё на текущий момент занято и свободно … кнопка проверить который будет показывать предыдущее состояние до
// такого момента пока пользователь не нажмёт проверить … слайдеры для каждого элемента … процент от общей памяти системы»; 4616: «название
// карточки: система … иконку … дашборд … там уже будет нормальная кнопка проверить ресурсы … все системные должны быть объединены в одну
// группу … отделить пользовательские данные от системных»; the mock approved 4622. The measurement is the web's own (`machineReport`,
// lib/web4-items/machine.ts) and is taken only on the person's «Проверить ресурсы»; the Pult shows the last one, kept by the node.
// «Ваши» — the registry's `kind: user` (custom elements and natives born on this node); «Системные» — the core, the preinstalled natives
// and the node's own services (tunnels, the guard) folded into one row.
import "server-only"
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { machineFacts, machineReport, type MachineFacts, type MemoryRow } from "@/lib/web4-items/machine"
import { elementDisplayName } from "@/lib/web4-items/element-name"
import { elementDir } from "@/lib/web4-items/element-github"
import { dirBytes, ticketFor } from "@/lib/node/tg-app/archive"
import battery from "@/lib/node/battery.cjs"

export type TgSysRow = { id: string; name: string; mb: number; own: boolean }
// 933 (Roma 4654/4660): the node's own laptop battery beside the dashboard icon; null — no battery (a server, a desktop), nothing drawn
export type TgBattery = { percent: number; charging: boolean; minutesLeft: number | null } | null
export type TgSystem = { machine: MachineFacts; rows: TgSysRow[]; nodeMb: number; at: string; battery: TgBattery }
type Saved = { machine: MachineFacts; memory: MemoryRow[] | null; at: string }
type Out = { ok: true; [k: string]: unknown } | { ok: false; reason: string; status: number }

const ROOT = process.cwd()
const FILE = join(ROOT, "data", "node", "pult-system.json")
const ID = /^[a-z0-9][a-z0-9-]{0,39}$/

function registry(): { id: string; kind?: string }[] {
  try { return (JSON.parse(readFileSync(join(ROOT, "WEB4-ITEMS-REGISTRY", "web4-items.json"), "utf8")) as { services?: { id: string; kind?: string }[] }).services ?? [] } catch { return [] }
}
export const ownIds = () => new Set(registry().filter((e) => e.kind === "user").map((e) => e.id))

async function measure(): Promise<Saved> {
  const r = await machineReport()
  const saved = { machine: r.machine, memory: r.memory, at: new Date().toISOString() }
  mkdirSync(dirname(FILE), { recursive: true })
  writeFileSync(FILE, JSON.stringify(saved, null, 2) + "\n")
  return saved
}

function shape(s: Saved, lang: string): TgSystem {
  const own = ownIds(), known = new Set(registry().map((e) => e.id))
  const rows: TgSysRow[] = []
  let services = 0
  for (const m of s.memory ?? []) {
    if (m.id === "core") rows.push({ id: "core", name: lang === "ru" ? "Ядро" : "Core", mb: m.mb + m.watchMb, own: false })
    else if (known.has(m.id)) rows.push({ id: m.id, name: elementDisplayName(m.id), mb: m.mb + m.watchMb, own: own.has(m.id) })
    else services += m.mb + m.watchMb
  }
  if (services) rows.push({ id: "services", name: lang === "ru" ? "Службы узла" : "Node services", mb: services, own: false })
  rows.sort((a, b) => b.mb - a.mb)
  return { machine: s.machine, rows, nodeMb: rows.reduce((a, r) => a + r.mb, 0), at: s.at, battery: battery.read() as TgBattery }
}

/** The Pult's state: the last measurement (taken once if the node has none yet). */
export async function pultSystem(lang: string): Promise<TgSystem | null> {
  try {
    const saved = existsSync(FILE) ? (JSON.parse(readFileSync(FILE, "utf8")) as Saved) : await measure()
    return shape(saved, lang)
  } catch { return null }
}

/** `do: "check"` — «Проверить ресурсы»; `do: "live"` — RAM and disk now; `do: "info"` + `id` — the element's data card; `do: "link"` + `id` or "system" — a download link. */
export async function systemAction(act: unknown, id: unknown, lang: string): Promise<Out> {
  if (act === "check") return { ok: true, system: shape(await measure(), lang) }
  // 932-4 (Roma 4632: «состояние оперативной памяти лучше в реальном времени … один раз в 30 секунд … второй индикатор диск»): the light
  // reading — RAM and disk only (os + statfs, milliseconds); the Pult asks it every 30 s while it is on the screen, never in the background
  if (act === "live") return { ok: true, machine: await machineFacts(), battery: battery.read() as TgBattery }
  // «Выгрузить данные»: a one-time link the phone's browser downloads (app/api/node/tg-app/archive)
  if (act === "link") {
    if (id !== "system" && (typeof id !== "string" || !ID.test(id) || !ownIds().has(id))) return { ok: false, reason: "not-own-element", status: 400 }
    return { ok: true, href: `/api/node/tg-app/archive?t=${ticketFor(id as string)}` }
  }
  if (act !== "info") return { ok: false, reason: "do-check-or-info", status: 400 }
  if (typeof id !== "string" || !ID.test(id) || !ownIds().has(id)) return { ok: false, reason: "not-own-element", status: 400 }
  const dir = elementDir(id), data = join(ROOT, "data", "services", id)
  let commit: string | null = null, committedAt: string | null = null
  try {
    const head = readFileSync(join(dir ?? "", ".git", "HEAD"), "utf8").trim()
    commit = head.startsWith("ref: ") ? readFileSync(join(dir ?? "", ".git", head.slice(5)), "utf8").trim().slice(0, 7) : head.slice(0, 7)
    committedAt = statSync(join(dir ?? "", ".git", head.startsWith("ref: ") ? head.slice(5) : "HEAD")).mtime.toISOString()
  } catch { /* a packed ref or no repository — the card says «—» */ }
  let last: string | null = null
  try { last = (JSON.parse(readFileSync(join(data, "archive.json"), "utf8")) as { exportedAt?: string }).exportedAt ?? null } catch { /* never exported */ }
  return { ok: true, id, name: elementDisplayName(id), commit, committedAt, dataMb: Math.round(dirBytes(data) / 1048576), lastExport: last }
}
