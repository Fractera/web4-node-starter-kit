// @api redraw the core pages on the node's settings signal
// POST /api/settings/changed — сигнал узла «настройки сменились», ключ узла в `X-Settings-Key`. Его шлют конец сборки ядра
// (`lib/deploy/quiet-build.cjs`) и каталог элементов (`lib/web4-items/catalog-push.ts`): собранные страницы ядра перерисовываются без
// пересборки. 716 (владелец 2026-11-10: элементов «Дизайн» и «Блоки» у узла нет): прежде дверь ещё забирала оформление у элемента
// «Дизайн» (шаг 309); теперь оформление ядра — его DESIGN-CONFIG, засеянный темой сайта перед сборкой (`scripts/sync-site-design.mjs`).
import { NextRequest, NextResponse } from "next/server"
import { callerElement, callerOf, isNode } from "@/lib/node/caller"
import { revalidatePath } from "next/cache"
import { isSettingsProvider, pullProjectIdentity, subscribeCore } from "@/lib/web4-items/project-identity.mjs"

// 883 (Roma 2573; aifa.dev 2026-12-06, Telegram 4216): CONFIG signals here too after the architect saves (the core subscribes at its
// start) — the project's identity is asked again before the pages are redrawn. Every signal also renews the subscription, so a CONFIG
// that was not up when the core started still learns the core's door.
export async function POST(req: NextRequest) {
  // 922-3: CONFIG signals with its OWN key (the core's pair-key door answers «core» with key null); the node key still opens it.
  const root = process.cwd()
  const caller = callerOf(req.headers, { header: "x-settings-key" })
  if (!isNode(caller) && !isSettingsProvider(root, callerElement(caller))) return NextResponse.json({ ok: false, reason: "bad-key" }, { status: 401 })
  const pulled = await pullProjectIdentity(root, { timeoutMs: 5000 })
  await subscribeCore(root, Number(process.env.PORT) || Number(new URL(req.url).port), { timeoutMs: 5000 }).catch(() => null)
  revalidatePath("/", "layout")
  console.log(`[settings] сигнал узла: ${pulled.ok ? `имя проекта из CONFIG ${pulled.changed ? "обновлено" : "то же"}` : `CONFIG не ответил (${pulled.reason})`}; страницы ядра перерисованы`)
  return NextResponse.json({ ok: true, changed: true, identity: pulled.ok ? (pulled.changed ? "changed" : "same") : pulled.reason })
}
