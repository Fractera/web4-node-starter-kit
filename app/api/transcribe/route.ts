// @api turn a recorded voice fragment into written text
import { NextRequest, NextResponse } from "next/server"
import { requireRoles } from "@/lib/auth/require-roles"
import { PROTECTED_GROUP_ROLES } from "@/lib/roles"
import { openAiKey } from "@/lib/openai-key"
import { isBornElement } from "@/lib/web4-items/element-delete"
import { transcribeAudio } from "@/_tools/voice-input/server/transcribe"
import { openAiRefusal } from "@/lib/i18n/openai-error.i18n"
import { callerElement, callerOf } from "@/lib/node/caller"
import keyCard from "@/lib/node/openai-key-card.cjs"

// Дверь расшифровки речи для приложения.
//
// ТОНКАЯ ОБЁРТКА над серверной половиной инструмента: проверяет входящего,
// подставляет ключ и отдаёт результат. Вся работа с моделью живёт в инструменте —
// повторить её здесь значило бы завести вторую реализацию того же.
//
// 🔒 РОЛЬ ПРОВЕРЯЕТСЯ. Расшифровка стоит денег: открытая дверь превращается в
// чужой бесплатный сервис распознавания речи, оплаченный владельцем проекта.
// Роли те же, что у страниц, откуда голос вызывают.
//
// Ключ подставляется В ПАМЯТИ на время вызова: инструмент читает его из
// окружения процесса, а писать туда навсегда нельзя — оставленный ключ пережил
// бы своё удаление из настроек.

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(req: NextRequest) {
  // 336-3: `?item=<id>` — работа над элементом: ключ ядра, нет — ключ элемента (слово владельца 2026-09-29).
  const item = req.nextUrl.searchParams.get("item")
  // 836: the element's own agent pages (its terminal's paste window) dictate through the element's server with ITS key — for itself only
  const byElement = Boolean(item) && callerElement(callerOf(req.headers)) === item
  const denied = byElement ? null : await requireRoles(req, PROTECTED_GROUP_ROLES.staff)
  if (denied) return denied

  const key = openAiKey(item && isBornElement(item) ? item : null)
  if (!key) {
    // Отдельный код, а не общая ошибка: клиент по нему показывает подсказку,
    // где ключ добавить, вместо «что-то пошло не так».
    // 🛑 336: клиент читает `reason`, а здесь стояло только `error` — вместо «нет ключа» человек видел «не удалось».
    // 901-7 (Roma 3174): the node's own key missing — its card waits in the panel and the Pult (an element's own key is its business)
    if (!item) await keyCard.ensure(process.cwd()).catch(() => null)
    return NextResponse.json({ ok: false, error: "no-key", reason: "no-key" }, { status: 503 })
  }

  const form = await req.formData().catch(() => null)
  const file = form?.get("audio") ?? form?.get("file")
  // 617: голосовое из Telegram главному агенту — язык человека (`npm run transcribe`); голосовые поля страниц его не шлют.
  const language = form?.get("language")

  const had = process.env.OPENAI_API_KEY
  process.env.OPENAI_API_KEY = key
  try {
    const result = await transcribeAudio(file, typeof language === "string" ? language.toLowerCase().slice(0, 2) : undefined)
    if (result.ok) return NextResponse.json(result)
    // 726-0: a refusal of OpenAI carries the person's words, chosen HERE for the page's language (`uiLang`; a client carries no
    // dictionary) — the reason itself comes from the node's one reader of OpenAI's errors.
    const uiLang = form?.get("uiLang")
    // 901-7: a dead node key — the same card, so the person has where to type a working one
    if (!item && result.reason && keyCard.KEY.has(result.reason)) await keyCard.ensure(process.cwd()).catch(() => null)
    const words = result.reason ? openAiRefusal(typeof uiLang === "string" ? uiLang : "en", result.reason, result.link) : {}
    return NextResponse.json({ ...result, ...words }, { status: result.status || 500 })
  } finally {
    if (had === undefined) delete process.env.OPENAI_API_KEY
    else process.env.OPENAI_API_KEY = had
  }
}
