# 927 — an element's keys entered from Telegram, not only on the site

Roma, Telegram 4483 (2026-12-07 21:04): «У нас на ядре сделаны формы ввода чтобы вводить например ключи опен аи а вот в елемента такого
нет и ввод ключа только через сайт. Нужно сделать».

Found: an element agent's own request `ask-person --secret <NAME>` already brings the Telegram form «Ввести здесь, в Telegram» (core
768, skill secret-form). Missing: a place where the person enters or changes an element's key by themselves, from Telegram.

Shape said back (Telegram 4484), waiting for his yes:
- A section «Ключи» in every element's Mini App: the keys the element DECLARES in its passport (name, what for, where to take it, the
  last 4 characters of the one set), each with «Ввести» → the same masked form the core uses for OpenAI; the core writes the key into
  that element's key file and restarts it; the key never enters a chat.
- Template work (custom, then native) + the core's form reused; order: after 925.
Proof: an element declaring a test key → its Mini App lists it → entered from Telegram → the element answers with the key's last 4; a
key it did not declare cannot be written (negative).

## Added from fractera.ai's report (Roma 4485, `for-mac-store-openai-key-2026-12-07.md`)
- Hole 1 — the same form for an element's OpenAI key: today `lib/node/person-secrets.cjs:27` refuses OPENAI_API_KEY (`own-screen-openai`)
  and `npm run openai-key` writes only the core. 927 covers it: the form with a target element (`--for <id>`), OpenAI's live check, the
  write through `/api/architect/environment {target}`, the card shown by the element that needs the key.
- Hole 2 — the server reading a build copy of `.env.local`: ALREADY solved in both templates (869, `lib/live-env.mjs`); the store was of an
  older line and fixed itself (6b622a7). Nothing to do here.
- Hole 3 — `no-key` vs `rejected`: a 401 from OpenAI is «rejected», never «no key» — into the templates' OpenAI callers and skill
  use-ai-generation, with 927.
- Hole 4 — a core watcher of elements' external keys (their `/api/health`): a new resident behaviour → only on Roma's word; parked.

## Plan (2026-12-07 23:20 Canary, after the reset; Roma's «делай» 4489 on the shape, «Твой выбор твое решение твое ответственность» 4487)

**Reused — paths that open.** The declaration already exists: every element's `.env.example` groups third-party keys under
`# kind: foreign` (read by `scripts/services-install.mjs:348 parseExample`; a key once typed survives a reinstall, :1072). The masked
Telegram form exists: `app/api/node/secret-entry/route.ts` (768-4), opened from an element's Mini App by the act `entry` of
`lib/node/tg-app/own-card-act.ts:44` (893-9) — custom `/tg` already uses it (`tg/_components/tg-wait.client.tsx:104`, navigates to the
form with `#tgWebAppData=`). The save road: `lib/node/person-secret-save.ts` (`saveEnvSecret`, `saveOpenAiSecret` with OpenAI's live
probe). The checks: `lib/node/person-secrets.cjs` (`nameRefusal` — `own-screen-openai` at :27 is hole 1).

**Decisions (mine, one line each).**
- An element DECLARES a key by `# kind: foreign` in its `.env.example` — no new passport field: one declaration, already read by install.
- The comment line right above the variable is «what for»; an optional `# where: https://…` line is «where to take it».
- «Ввести» makes (or reuses) the element's own key card and opens the SAME form — no second form, the key never passes the element's code.
- OPENAI_API_KEY of an element goes through OpenAI's live check, then into that element's key file (hole 1), never the core's.
- A key not declared, a node key or a Stripe key can never be written from this section (negative control).
- The native's Mini App is drawn by the core (`lib/node/tg-app/element-page.cjs`) — its «Ключи» is core work, no native template change.

**Not in it:** hole 4 (a watcher of elements' keys — Roma's word only); Stripe keys (their own screen); editing `.env.example` from Telegram.

## Substeps
- **927-1** Core reader + door: `lib/node/element-keys.cjs` (declared foreign keys, set or not, tail ≥16 chars, OpenAI «from the core»)
  and `GET|POST /api/node/my-keys` (element key names it; POST {name} → its key card + a one-time form url). Proof: unit test with a
  fake element folder (listed, tail, undeclared → refused) + curl of the live door with an element key (200) and with none (401).
- **927-2** Hole 1: `person-secrets` kind `openai` with `element` (asked by that element or by the main agent for it); save = live probe
  → the element's file → restart; form words for it; `npm run openai-key -- --for <id>`; element's `ask-person --secret OPENAI_API_KEY`
  turns into it. Proof: person-asks tests (accepted for an element, refused for another's id) + a bad key refused by OpenAI live.
- **927-3** Native Mini App: a «Ключи» card in `element-page.cjs` + act `key` in `element-door.ts`. Proof: eyes screenshot of the page
  with a native's list + the act answering a url / refusing an undeclared name.
- **927-4** Custom template `/tg`: a «Ключи» row in Settings → widget `widget-dynamic-tg-keys` + door `tg/api/keys` (proxy to the
  core). Release custom template, roll to the custom elements. Proof: template prebuild green + eyes of `/tg/keys` on a live element.
- **927-5** Hole 3: the templates' OpenAI callers say `rejected` on 401/403, `no-key` only without a key; skill use-ai-generation. Rides
  927-4's release and a native release. Proof: a caller test with a fake 401 → `rejected`; no key → `no-key`.
- **927-6** Live proof from Telegram: a test element declares `TEST_927_KEY` → its Mini App lists it → Roma types it in the form → the
  list shows its tail; an undeclared name refused. One core build for 927-1..3 (asked first), one release per template.
