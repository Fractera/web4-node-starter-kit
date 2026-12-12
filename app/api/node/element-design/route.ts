// @api the element's design tab skills references prototypes and pin
import { spawnSync } from "node:child_process"
import { join } from "node:path"
import { NextRequest, NextResponse } from "next/server"

import { requireRoles } from "@/lib/auth/require-roles"
import { idOfAddress } from "@/lib/web4-items/element-address"
import { searchDesignSkills } from "@/lib/main-agent/design-skills.mjs"
import { designPreviews, withPreviews } from "@/lib/main-agent/design-previews.mjs"
import { designState as state, generatePrototype, pinPrototype } from "@/lib/main-agent/element-design-actions"
import { addRef, approveSkill, removeRef, removeSkill, setTest, starSkill } from "@/lib/main-agent/element-design-store"
import { prototypeShot } from "@/lib/main-agent/element-prototypes"

// ВКЛАДКА «СТРОИТЕЛЬСТВО → ДИЗАЙН» ЭЛЕМЕНТА (узел, шаг 711). Владелец 2026-11-09: навыки дизайна — живым поиском (своя коллекция,
// база узла в графе, проверенный каталог; списка в коде нет), кандидаты элемента, кандидаты на тест со своими референсами, кнопка
// «Сгенерировать тестовую страницу» и «Закрепить». Выбор лежит в пространстве самого элемента в базе узла
// (`lib/main-agent/element-design-store.ts`); прототипы пишет агент элемента в своей папке, ядро их только читает. Генерацию и
// закрепление делает агент элемента — нажатие человека будит его с заданием прохода дизайна (`Build process, design:`), по одному.
// 950-1: что делает нажатие — общая копия с мастерской элемента (`lib/main-agent/element-design-actions.ts`); сохранённый навык — место в
// открытом заходе облика (`site`), не больше пяти: шестой не сохраняется (409 `limit-5`, Roma 506).
// 🔒 ЗАКРЫТА РОЛЬЮ: архитектор и администратор.
export const dynamic = "force-dynamic"

const ROLES = ["architect", "admin"] as const
const NO_STORE = { "Cache-Control": "no-store" }
const MARK = /^[a-zA-Z0-9][a-zA-Z0-9._:/@-]{0,119}$/
const ORIGINS = new Set(["own", "base", "catalog"])
const LIMIT_WORDS = "at most 5 skills in one comparison — remove one to add another, or approve a winner and start the next comparison"

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: NO_STORE })
const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "")

export async function GET(req: NextRequest) {
  const denied = await requireRoles(req, ROLES)
  if (denied) return denied
  const q = req.nextUrl.searchParams
  const element = idOfAddress(q.get("item") ?? "")
  if (!element) return json({ ok: false, error: "unknown element" }, 404)
  const shot = q.get("shot")
  if (shot) {
    const png = prototypeShot(element, shot, q.get("size") === "mobile" ? "mobile" : "desktop")
    return png ? new NextResponse(new Uint8Array(png), { headers: { "Content-Type": "image/png", ...NO_STORE } }) : json({ ok: false }, 404)
  }
  try {
    if (q.has("q")) {
      // 958: the same «Превью» as the element's studio — the showcase's living pages joined to every source
      const [found, map] = await Promise.all([searchDesignSkills(process.cwd(), q.get("q") ?? ""), designPreviews(process.cwd()).catch(() => ({}))])
      return json({ ok: true, ...found, own: withPreviews(found.own, map), base: withPreviews(found.base, map), catalog: withPreviews(found.catalog, map) })
    }
    return json(await state(element))
  } catch (e) {
    return json({ ok: false, error: String(e instanceof Error ? e.message : e).slice(0, 300) }, 502)
  }
}

export async function POST(req: NextRequest) {
  const denied = await requireRoles(req, ROLES)
  if (denied) return denied
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  const element = idOfAddress(str(body?.item, 60))
  if (!body || !element) return json({ ok: false, error: "unknown element" }, 404)
  const action = str(body.action, 20)
  const mark = str(body.mark, 120)
  try {
    if (action === "add-skill") {
      const s = (body.skill ?? {}) as Record<string, unknown>
      const m = str(s.mark, 120)
      if (!MARK.test(m) || !ORIGINS.has(str(s.origin, 10))) return json({ ok: false, error: "bad skill" }, 400)
      const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null)
      const r = await starSkill(element, "site", { mark: m, name: str(s.name, 80) || m, origin: str(s.origin, 10), source: str(s.source, 120) || null, summary: str(s.summary, 600) || null, licence: str(s.licence, 40) || null, stars: n(s.stars), installs: n(s.installs), scripts: n(s.scripts) ?? 0 })
      if (!r.ok) return json({ ok: false, reason: r.reason, error: LIMIT_WORDS }, 409)
    } else if (action === "remove-skill" && MARK.test(mark)) {
      await removeSkill(element, mark)
    } else if (action === "set-test" && MARK.test(mark)) {
      const r = await setTest(element, mark, body.test === true)
      if (!r.ok) return json({ ok: false, reason: r.reason, error: LIMIT_WORDS }, 409)
    } else if (action === "add-ref" && MARK.test(mark)) {
      const url = str(body.url, 500)
      if (!/^(https?:\/\/|\/api\/media\/)/.test(url)) return json({ ok: false, error: "a reference is a link or an uploaded image" }, 400)
      await addRef(element, mark, url, str(body.mediaId, 80) || null, str(body.caption, 300) || null)
    } else if (action === "remove-ref" && typeof body.id === "number") {
      await removeRef(element, body.id)
    } else if (action === "generate" && MARK.test(mark)) {
      return json(await generatePrototype(req.nextUrl.origin, element, mark, body.scriptsYes === true, str(body.from, 48) || "home"))
    } else if (action === "pin") {
      const r = await pinPrototype(element, str(body.prototype, 48))
      // 950-1: the pinned prototype's skill wins the open set of the site — the next set seats it as the champion
      if ("pinning" in r && r.skill) await approveSkill(element, "site", r.skill, null)
      return json(r)
    } else if (action === "build") {
      // 711-8 ✗ found live on qfx9w: a prototype's sections are code — the element's running server shows them only after a build, so the
      // link opened an empty page. The press builds the element (a model-free act of the core, `services:install --only`), detached from
      // the core's process tree; the public pages do not change — a prototype is the architect's page until the pin.
      spawnSync(process.execPath, [join(process.cwd(), "scripts", "spawn-free.mjs"), join("scripts", "services-install.mjs"), "--only", element], { cwd: process.cwd(), timeout: 15_000 })
      return json({ ...(await state(element)), building: true })
    } else {
      return json({ ok: false, error: "unknown action" }, 400)
    }
    return json(await state(element))
  } catch (e) {
    return json({ ok: false, error: String(e instanceof Error ? e.message : e).slice(0, 300) }, 502)
  }
}
