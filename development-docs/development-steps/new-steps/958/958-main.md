# 958 — The design studio knows which skills have a living page: the badge «Превью»

Asked: fractera.ai's main agent, Roma's words 621 and his «Да» 623 to its retelling, forwarded by Roma (Telegram 890, 2026-12-12); intake
`pre-steps/2026-12-12-design-preview-badges.md` (read it whole — the measured facts, the traps and «done means» live there).

Serves: a person chooses a design in their element by a name and one line; the showcase https://design.fractera.ai has the real pages and
helps nobody choose until the place of choice shows them. And an old node must get every new page without an update.

## Today (code read 2026-12-12)
- `lib/main-agent/design-skills.mjs` `designLibrary()` (10-min memory copy, `LIST_TTL_MS`) = the node's base + `catalog/cards.jsonl`,
  `oneList()` dedups by mark only → `design-taste-frontend` stands twice. Served by `app/api/node/my-design/route.ts?library=1`.
- The template's studio row (`widget-dynamic-design-skills/skills.client.tsx`): star, name, «Сайт» (skills.sh/GitHub). No badge.
- The showcase: `https://design.fractera.ai/index.json` `previews[]` (`source`, `skill`, `page`, `made`…), CORS *, ETag. 11 pages.

## The plan (substeps; agreed with Roma before code)
1. **The core reads the showcase, live, no timer** — `lib/main-agent/design-previews.mjs`: when the library is asked and the disk copy
   (`data/node/design-previews.json`) is older than 1 hour: one GET, 3 s, `If-None-Match`; silent / bad JSON → the last copy; no copy →
   no badges, no error. `page` taken only as a path on the showcase's host (`//x`, `https:`, `javascript:` → dropped). The address — one
   constant of the core.
2. **The join** — key `<source up to «/»>/<skill>` lower case (10 of 10 today; the mark alone loses Impeccable); each row gets
   `preview: { url, made } | null`; `oneList()` dedups by that key too (design-taste-frontend once).
3. **The template row** (custom template release): a skill with a page — the badge «Превью» by its name, the whole row opens
   `preview.url` in a new tab through ONE stretched link under the row; the star and «Сайт» sit above it and keep their jobs (the trap:
   `TgRowView href` wraps everything in `<a>`). Without a page — as today. Words: ru «Превью», en «Preview», the rest in the
   translation pass.
4. **The panel's computer tab** (the core's design search and saved skills) — the same badge and link.
5. **Fresh skills for old nodes, from Fractera only** — `lib/agent-kit/skills/catalog/fresh-cards.jsonl` in Fractera's public repo, the
   shape and marking of `cards.jsonl`, read live by the rule of 1 (raw GitHub, 1 h, disk copy, silent → as today); read by
   `designLibrary()` and `catalogCard()` (`scripts/catalog/adopt.mjs`); `hand` checks the card's fingerprint — changed → refused. The
   showcase never adds skills: it only gives links.
6. **Proofs** (intake «Done means» 1–6): exactly 10 badges on today's data, each page 200; a page added on the showcase shows its badge
   within an hour in an element neither updated nor rebuilt (fractera.ai adds a test page on my word; my Mac looks); negatives — the
   showcase closed (108 rows, no error, no wait), broken JSON (last copy), a foreign host in `page` (no badge); star ≠ page, keyboard;
   390 px and desktop, light and dark, the longest name in one row; a fresh card starred → handed → built, changed fingerprint refused.
7. **Release** — rides 1.3.39 with 953 + 955 + 957 (one core build, one template release); RELEASE.json in plain words: «В «Строительство
   → Дизайн» у навыков с живой страницей теперь есть «Превью»: нажмите на карточку и посмотрите дизайн целиком». The person needs the node
   update and the element update once; after that pages and badges come by themselves.

## Open for Roma
- Rows with a page first in the list? (my pick: yes — people look first at what can be seen).
