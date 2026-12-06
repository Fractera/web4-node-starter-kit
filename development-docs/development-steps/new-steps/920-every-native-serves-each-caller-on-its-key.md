# 920 — every native serves each caller on its own key: the standard, the skeleton, the guard (PLAN APPROVED — Roma 4184)

## Roma's words (verbatim)
**4172 (2026-12-06 17:37 UTC):** «у нас есть шаблон для запуска веб поиска не так ли? Мы продаем его за семь … это шаблон не задумывался
таким образом чтобы каждый элемент – пользователь который его создаст мог бы и должен был бы передавать свой собственный ключ
идентификатор и при необходимости настройки для того, чтобы каждый кастомный элемент сам платил за свои поиски внёс свою историю … прямо
сейчас нужно разработать единой стандарт навыки и сторожа для того чтобы в будущем пользователя который разрабатывают нативные шаблоны
сразу же получали именно такой макет при котором любой нативный шаблон работает с подписками элемента … речь идёт не столько о том чтобы
переделать наш нативный шаблон под правильную архитектуру сколько про то чтобы сделать так чтобы все нативные шаблоны в своей архитектуре
уже были построены с скелетом той части которой отвечает за это взаимодействия с элементами и ядром имели внутри себя файл readme.md и
несли навык стандарта … также имели определённые сторожи … два или даже три будут всегда и у всех: – идентификатор кастомного шаблону –
ключ … или токен – запрос. Всё остальное будет у каждого свое? Верно мыслю».
**4175:** effort to max. **4177:** «повтори полностью исследования и ответь на вопрос скажи что нового ты найдёшь». **4180:** «Теперь тебе
это исследование нужно превращать в план?»

**4184 (17:55 UTC) — the yes:** «Отличный план, сейчас я перешлю тебе проблему от сервера она небольшая ты её быстро решишь и сделаешь коммит
но пока не надо делать сборку. Сразу приступай после этого к работе над стандартом нормативного шаблона.»

## Measured (2026-12-06, code read; answers 4173 and 4179)
- **Who calls is solved:** a native's door names its caller from the key, never from the body — `lib/node-key.ts` of the native template
  (`nodeCaller`: the node key → `{kind:"node"}`; an element's own key or its pair key → `{kind:"element", id}`, HMAC-checked); a bought
  native (registry `kind: user`, behind the wall) is reached by a pair key (`keyToCall`, lib/node/element-call-key.cjs) since 2026-12-01.
- **Hole 1 — privacy:** Exa's `search-history` and `search-keep` get `caller` and never use it — every element reads every search;
  its deep-memory digest is one space.
- **Hole 2 — money:** `keyToCall` has no app rule, so an app of its own (another owner) can call a project native and spend the buyer's
  Exa key (`EXA_API_KEY`, one per Exa element).
- **Gap — the ledger:** `lib/usage-ledger.cjs` (step 726-1, `npm run money`) exists in the native template; Exa never calls it. Its line
  has no field for whom a call was made.
- Exa's answer already carries `costDollars`. The A2A card already lists every door with `key`, `input`, `output`, `errors`, `callers`
  (guard `check:a2a-card`). The secret window (step 768) writes only into the asker's own key file (`saveEnvSecret`, lib/node/person-secret-save.ts).
- **Exa's terms (primary source: https://exa.ai/terms, PDF fetched 2026-12-06):** 1.1 the API licence is «non-transferable,
  non-sublicensable»; 4.2(e) no «resell, lease or sublicense the Services to any third party without our prior consent»; 4.2(a) no
  distributing information obtained through the Services; 2.1 Authorized Users make accounts of their own; no clause forbids one person
  several accounts, but 10.3 lets Exa close an account «for any or no reason». ⇒ A caller of ANOTHER owner must never run on the buyer's key.

## The standard (the shape this step builds)
1. **Who** — only from the key (exists). Never a field of the request.
2. **Whose key pays** — each door declares it in the A2A card: `payer: "caller" | "owner"`, `secrets: [{ name, where }]`,
   `fallback: "refuse" | "owner-for-project"` (default refuse). Order: the caller's own key → the owner's key only for a caller of the
   same project and only when the card allows → refusal `412 no_caller_key` naming the window. An app of its own never falls back.
3. **The request** — the native's own input, as its card shows (exists).
4. **Always also:** the cost in every answer; the history and the memory of a call belong to its caller (others never read them); one
   ledger line per paid call with `for` (the caller) and `payer` (own | owner) — never the key.
5. **Optional:** the caller's settings (not secret) in the same vault cell, set through the native's own door.
Honest limit: whoever calls the provider holds the key — the native's code sees it; a proxy in the core would hide it but break «an
element lives without the core». Advice in the window: a separate key for every native.

## Substeps (each: plan → code → proof by two planes → commit)
1. **[DONE — core 69bdeb52, workshop 2e0ecd3, completed-steps/920-1.md] The contract in words** — native template: README section «Callers: who calls, whose key pays, whose history», the build skill
   `serve-callers`, the A2A card door fields above; `check:a2a-card` validates them. Proof: card samples accepted / refused (a door with
   `payer: caller` and no `secrets` → refused).
2. **[DONE — workshop 94c507d, core 4366dbb7, completed-steps/920-2.md] The skeleton** — native template `lib/callers/`: `paidCall(caller, { provider, endpoint, secret, run, cost })` (the key by the order
   above, the call, the ledger line, the cost back), the vault reader (`<SERVICE_DATA_DIR>/callers/<caller>/secrets.env`, 0600, read at
   every call — no restart), `mine(caller, rows)` for history and memory; the caller's app (project | own) asked from the core — an
   existing door if one answers it, else one door with the native's key. Proof: unit tests on a stub provider; negative controls — B reads
   A's history → nothing; an own app with no key → 412 while the owner's key exists; the key's value absent from every file written.
3. **[DONE — workshop d73cb05, completed-steps/920-3.md] The guard and the conformance suite** — native template `check:callers` (in prebuild, `--spoil` as its negative control): in
   `app/api/**` no outbound `fetch` to a non-loopback host and no provider key from `process.env` / `.env.local` past `paidCall`; every
   door with `payer: caller` imports it. `test:callers` — the suite every native keeps green. Proof: spoil → RC=1, restored → RC=0.
4. **[DONE — core 403b6b9c, completed-steps/920-4.md] The window «on behalf of»** — core: an element's card `--secret <NAME> --for <native>`: the native exists, its card declares
   `<NAME>`, the asker is named by its key → written only into the asker's cell of that native (the wall-aware writer, like
   `writeElementSecret`), nothing restarted; the Telegram form says «ключ <NAME> для «<native>» — от имени «<element>»». Proof:
   person-asks tests — an undeclared name refused, another element's cell untouched, the value never in a log or the request file; eyes
   on the window and the form.
5. **[DONE — core 4366dbb7 + a797f37e, completed-steps/920-5.md] The ledger learns «for whom»** — core `lib/usage-ledger.cjs` FIELDS += `for`, `payer` (the kit's byte copy, `check:openai-calls`);
   `npm run money` groups by caller; skill `money-and-resources`. Proof: ledger test; money with two callers.
6. **[DONE — workshops custom f940eaf, native 70778bc, core aa47a239, completed-steps/920-6.md] The caller's side** — custom template: skill line «a native answered `no_caller_key` → `npm run ask-person -- … --secret <NAME>
   --for <native> --where <url>`, never the key in a chat or in code»; its `ask-person` passes `--for`. Proof: the template's test; live in 7.
7. **[CODE DONE — Exa workshop 8bed757, native 8c4bc0c, completed-steps/920-7.md; the live run in 10] Exa onto the standard** (Roma's exception 868 — my starter): search through `paidCall` (`payer: caller`,
   `fallback: owner-for-project`), history and keep per caller, the memory digest per caller (measure first how the memory starter
   scopes a sub-space; no scope → the digest stops mixing callers), its card, README, ledger lines; both holes closed. Proof: Exa tests
   (A/B, own app refused, the ledger line); live on this node — two elements search, each sees only its own, `npm run money` two lines.
8. **[CODE DONE — core 54eaa75d, client 36d1da5, completed-steps/920-8.md; eyes in 10] One fixed block «Как стартер работает в проекте»** (Roma 4200 «маркетплейс вообще не должен претерпеть никаких изменений», then 4202
   «если речь идёт только о справочной информации то ты сделал все правильно … мы можем это сделать фиксированным блоком по информации
   потому что абсолютно любой элемент который попадёт в Маркетплейс будет причинён таким же правилам»; my say-back 4206, his «Да» 4208).
   The same words for every starter: installed once, serves every element of the project; an outside service is paid by each element with
   its own key, its own subscription, its own history. Where: the payer's window (core, `STARTER_RULES` in market-purchase.mjs), the
   store's card (standard v1.6, the store's agent), the client «Маркетплейс» (its agent, my task, rides 920-10). Proof: market-purchase test
   — the block in ru and en, a long cart keeps it under the 400 cut; eyes on the window in 920-10.
9. **[DONE — core (CLAUDE.md §3, seal d40488caddb0), native 5176817, completed-steps/920-9.md; Roma 4213 by voice] Laws** — one line in the core's instruction (section 3) and in the native template's sealed instruction, drafted here, written only
   on Roma's word (memory «cheap law edits»: template guards first, a behaviour harness, a clean window).
   **Found in 920-1:** the native instruction's section 4 says «The core shows a native element neither «Working process» nor «Payments»:
   no paid outside services and no payments» — false for a paying native (Exa); its line becomes «a paid outside service only through
   the payer contract (skill `serve-callers`)», on Roma's word.
10. **Releases** — native template, custom template, the client «Маркетплейс» template (36d1da5), Exa's new version (v1.6 to fractera.ai with its core update), core prebuild → the core build after Roma's explicit yes →
   RELEASE.json → the servers. One build for all of it (with 919's three fixes riding).
   **Done before the build (2026-12-06, Roma 4225):** native v0.1.100, custom v0.3.269, Exa v0.1.3 released (CI green); pins 45f7db2d,
   59fb63bd; natives rolled 3b69933c + 3450cb6d (CI green ×7); the tool a93709f4. **The case matrix of the one core build:**
   | Cell | What rides | Proof |
   |---|---|---|
   | this computer, the architect's page | 883 identity from CONFIG | a name changed in CONFIG shows without a rebuild, and back (eyes) |
   | this computer, an element's keyed call | 920 the elements door `app`, money by caller | `/api/node/elements?id=` names `app`; `npm run money -- --for` |
   | this computer, the person in Telegram | 920 the window «on behalf of», 56162cf2 deletion card | `ask-person --secret EXA_API_KEY --for a7v66` from a custom element → the form names a7v66, the cell 0640 |
   | this computer, the payer's window | 920-8 the fixed note | eyes on the window (ru) |
   | Windows | 919 path fixes | three-os CI of the release push |
   | a server (aifa.dev, CET) | 883, 921 (custom v0.3.269 by offer to r5o5m) | after the update: the architect's page shows its project; r5o5m's prebuild passes, deployed, first screen seen |
   | a server, a walled native (a bought Exa) | 920 the caller's cell | after the update: a walled element's bot answers (memory walled-bot gate) — no bought Exa on the servers yet: named, not run |

11. **[CODE DONE — core 54eaa75d, native 1c91dbb, Exa fe7f3b2, client 36d1da5, completed-steps/920-11.md; eyes in 10] The a2a design flag** (Roma 4202: «важно в описании элементы где-то хранить предназначено для поддержания этого протокола или нет и
   это одно из архитектурных потребностей … конкретно элемент мы явно указываем что этот протокол не поддерживается»; «Да» 4208). Passport
   `network: { a2a: true|false, why }` — the author's declaration «built to serve outside agents (Lagrix)», beside `visibility` (where it
   is now, the architect's switch). The native template's passport carries `a2a: false` by default; the core's passport guard: malformed →
   problem, a native without it → warning only (a hard fail would turn every born native red: the rollout cannot patch a passport, 1.3.18's
   trap) — the hard gate is the store's validator (v1.6: no declaration, no listing); Exa: false — exa.ai/terms 4.2(e) no resale. The core
   keeps `a2a` from the store's search answer for the client and `npm run market` prints it. Later, not built: Lagrix takes only `a2a: true`.
   Proof: passport-network samples (valid ✓, malformed ✗, native absent ⚠, custom absent silent); market answer keeps `a2a`, a malformed
   one → null.
**Not in this step:** the agents' Claude subscriptions (already one account per element), a proxy in the core, Lagrix.
