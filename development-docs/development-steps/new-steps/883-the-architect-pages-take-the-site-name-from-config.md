# 883 — the architect's pages take the site name from CONFIG like every other page

**Roma 2573 (2026-12-01 10:13 UTC), verbatim:** «Ещё проверь небольшой дефект . На странице архитектора в левом верхнем углу экрана есть
короткое название компании возможно там ещё есть логотип возможно есть ещё Favicon этой субдомена. Так вот я использовал элемент CONFIG
для того чтобы изменить название и обнаружил что корень, и другие страницы все получили в левом верхнем углу но название за
исключениемстраницы архитектора.»

**Status (2026-12-06): CODE DONE — the core commit «883, 921» of this day; the live proof (eyes) rides the release build of 920-10.**
**The cause** (found by aifa.dev's main agent, forwarded by Roma 2026-12-06, Telegram 4213 «у меня две ошибки на сервере … перед сборкой
их надо будет исправить», 4216 the report): the elements take the project's identity from CONFIG, the core's pages read only the core's own
`APP-CONFIG/app-config.json` (`config/app-config.ts` → `lib/construct-metadata.ts`); and one short name was not enough — the default title
template «%s | Fractera» and site name «Fractera» overrode it. **The fix:** `lib/web4-items/project-identity.mjs` — the core asks CONFIG
(found by `provides: project-settings`, `project-settings-source.mjs`) at its start (`instrumentation.ts`, not awaited) and on every node
signal at `/api/settings/changed` (which also renews its subscription to CONFIG's signal), keeps the copy in `data/node/project-settings.json`
and takes ONLY the identity (names, description, author, logo, icons, title template, keywords, social links, site name, their
translations) — never `url`; `getAppConfig` lays it over the core's own file; `configValueForLang` makes a title template and a site
name still on Fractera's defaults follow the project's own name. `APP-CONFIG/app-config.json` in git is `{}` now (it carried this node's
`url`); every node keeps its own value over the update (`lib/deploy/node-records.cjs`). **Proofs so far:** `scripts/project-identity.test.mjs`
11 ok (identity only, never url; the node key; unchanged on the same answer; subscribed; negatives: malformed → refused, silent CONFIG →
old copy stays, no provider → no-provider); red control: `url` let through → 2 FAIL; live pull from this node's CONFIG (24685) →
`{"ok":true,"version":"f857b1427e31270b"}`, identity `{}` (this node's CONFIG holds no name — Fractera's own). tsc clean on the changed
files; check:api, check:element-equality, check:static OK. **Owed:** after the build — the name changed in CONFIG shows on the architect's
page without a rebuild (eyes), and back.

Old status: recorded, cause not found yet (routed by use-development-steps §3 as C: another capability than 881's buying road; 881 is not
interrupted). First look (10:15): the core's `APP-CONFIG/app-config.json` holds only `url`; the architect layout
(`app/[lang]/(architectLayer)/layout.tsx`) takes no name from CONFIG directly — find the top-left name, the logo and the favicon of the
architect shell and where each reads from; check whether the core listens to CONFIG's change signal (§3: «Changes in CONFIG reach the
elements by a signal, without a rebuild») or bakes the name at its build. Proof: change the name in CONFIG → the architect page shows it
without a rebuild (eyes), and the negative — before the fix it does not.
