import type { NextConfig } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// 873-6: the Fractera release this build is (`RELEASE.json`, checked by `check:release`) — baked like the build time below, so
// `/api/health` answers the release the RUNNING build was made from, never a newer file merged but not built yet.
const RELEASE = (() => { try { return String(JSON.parse(readFileSync(join(process.cwd(), "RELEASE.json"), "utf8")).version ?? ""); } catch { return ""; } })();

// 🪦 `siteRedirects()` (280-3: non-architect paths → the site) removed by 285-6 — the core serves only architect
// pages at its root, and the project shell links to the site by absolute addresses.

// 🔒 ЗДЕСЬ БЫЛА ОБЁРТКА `withWorkflow` — СНЯТА 2026-08-13 (уборка перед
// развёртыванием, вопрос владельца про `app/.well-known`).
//
// Workflow DevKit пришёл в проект шагом 183 ради агентных сценариев: он ставит
// в сборку своё преобразование (директивы «use workflow» / «use step») и
// открывает наружу внутренние адреса `/.well-known/workflow/*`.
//
// К этому дню он не делал ничего. Проверено тремя фактами: в порождённом
// манифесте `"workflows": {}` — пусто, ни одной директивы «use workflow» или
// «use step» во всём коде нет, а сама папка `app/.well-known` не отслеживается
// git (внутри собственный `.gitignore` с `*`), то есть рождается сборкой и
// живёт только на диске.
//
// Итог: преобразование выполнялось в каждой сборке, служебные адреса были
// открыты наружу, и всё это ради подсистемы, которой в продукте нет с шага 500
// вместе с агентами. Пустая обёртка опаснее отсутствующей: следующая сессия
// принимает её за используемую и строит вокруг.
//
// Папку можно удалить с диска — она не вернётся, потому что её больше некому
// порождать.

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],

  // 870: the build never walks data/ — a walled element's private folder there (0700) killed every core build of a server. Why, what was
  // measured and what this loader may never touch: lib/build/untraced/loader.cjs.
  turbopack: {
    rules: {
      "*.{ts,tsx,mjs,cjs,js}": {
        condition: { all: [{ not: "foreign" }, { not: "browser" }, { not: { path: "lib/build/untraced/*" } }, { content: /["'](?:node:)?(?:path|fs|fs\/promises|child_process)["']/ }] },
        loaders: ["./lib/build/untraced/loader.cjs"],
      },
    },
  },

  // 🔒 261: страница «Архитектура» стала страницей M2M. Старый адрес живёт в
  // чужих закладках и ссылках — он отвечает постоянной переадресацией, а не 404.
  async redirects() {
    return [
      { source: "/:lang/architecture", destination: "/:lang/m2m", permanent: true },
      { source: "/:lang/architecture/index.md", destination: "/:lang/m2m/index.md", permanent: true },
      // 742-10: Dashboard → «Этот компьютер» moved to «Домен и хостинг» → «Мониторинг сервера» (the owner, 2026-11-14: «продублируй
      // информацию сюда а в дашборд она не нужна»). Both forms of the old address, before the `/architect` rule below; temporary — a 308
      // would stay in browsers for good.
      { source: "/:lang([a-z]{2})/architect/dashboard/this-computer", destination: "/:lang/hosting/monitoring", permanent: false },
      { source: "/:lang([a-z]{2})/dashboard/this-computer", destination: "/:lang/hosting/monitoring", permanent: false },
      // 745: the sign-in screens are tabs of the auth element's «Рабочий процесс → Провайдеры» (the owner, 2026-11-15); their folders
      // `architect/auth/google|resend` stay as the screens' source, and the old addresses lead to the tabs, where the element's menu is.
      { source: "/:lang([a-z]{2})/architect/auth/google", destination: "/:lang/auth/workflow/providers/google", permanent: false },
      { source: "/:lang([a-z]{2})/auth/google", destination: "/:lang/auth/workflow/providers/google", permanent: false },
      { source: "/:lang([a-z]{2})/architect/auth/resend", destination: "/:lang/auth/workflow/providers/magic-link", permanent: false },
      { source: "/:lang([a-z]{2})/auth/resend", destination: "/:lang/auth/workflow/providers/magic-link", permanent: false },
      // 🔒 285-6: THE ARCHITECT PAGES LIVE AT THE ROOT OF THE CORE — owner 2026-09-24: «должно быть так:
      // https://architect.throughsongs.com/ru/». The folder stays `(architectLayer)/architect/` (424 places build
      // their links from it); the address loses `/architect`: an old address answers with a redirect to the clean one,
      // and the clean one is served by the rewrite below. The core has no other pages (280-2b), so every
      // `/<lang>/…` of the core is an architect page — and the proxy's gate guards every such path.
      // 🪦 280-2b `/:lang → /:lang/architect` and 280-3 `siteRedirects()` (non-architect paths → the site) are gone:
      // the header and footer now link to the site by absolute addresses (the project shell, 285-3).
      { source: "/:lang([a-z]{2})/architect", destination: "/:lang", permanent: false },
      // 837-0e: an element's keyed call across the wall (`X-Node-Key`, its agent pages → its kit doors) is NOT redirected: Node's fetch
      // cannot follow a 307 with a body (POST → «detached ArrayBuffer», measured 2026-11-22 — every switch, ticket and session of an
      // element's page died as an empty 500). It lands on the route file itself; the proxy's gate knows both forms (isKitDoor). Skill `server-wall`.
      { source: "/:lang([a-z]{2})/architect/:path*", destination: "/:lang/:path*", permanent: false, missing: [{ type: "header", key: "x-node-key" }] },
    ];
  },

  // 285-6: the clean address is served by the architect page. `afterFiles` — only where the file system has no
  // route of its own (`llms.txt`, `manifest.webmanifest` keep theirs).
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        { source: "/:lang([a-z]{2})", destination: "/:lang/architect" },
        // 836-3: the 834-4 element agent frame left the core (an element's agent pages live in the element itself) — and with it the
        // exception it needed here.
        // 837-0e: a keyed element call already names `/<lang>/architect/<id>/…` and must land on that route file — without this condition the
        // rewrite runs before dynamic routes and doubles «architect» (404; proven on a scratch Next 16.2 build, 2026-11-22).
        { source: "/:lang([a-z]{2})/:path*", destination: "/:lang/architect/:path*", missing: [{ type: "header", key: "x-node-key" }] },
      ],
      fallback: [],
    };
  },

  // 🔒 МОМЕНТ СБОРКИ ВЫЧИСЛЯЕТСЯ ОДИН РАЗ — ЗДЕСЬ, А НЕ НА ЗАПРОС.
  // `next.config.ts` читается сборкой, и всё, что объявлено в `env`, Next
  // подставляет в бандл literal-ом. Поэтому `/api/health` отдаёт МОМЕНТ
  // СБОРКИ, а не момент старта процесса: вычисли его в модуле маршрута —
  // получишь время загрузки модуля, и после `pm2 reload` без пересборки
  // значение обновится, соврав, что сборка новая.
  env: {
    NEXT_PUBLIC_BUILT_AT: new Date().toISOString(),
    NEXT_PUBLIC_RELEASE: RELEASE,
  },
};

export default nextConfig;
