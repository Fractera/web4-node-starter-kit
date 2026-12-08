# 938 — the GitHub key from Telegram: a secure form of its own

## 1. The words (forwarded, Roma 4867, 2026-12-08 20:24 Canary)

Roma forwarded the letter of fractera.ai's main agent (Fractera 1.3.31, core e68d3d2a), `for-mac-github-token-form-2026-12-08.md`,
with no words of his own. Its point: to finish my task for fractera.ai's install button (step 934, Roma 4858) that agent wanted to make
a repository for root (root's own agent is out of its weekly limit until 10.12) — `github-backup create` → `token-rejected`: the node's
GitHub key (…4U7n, 2026-11-23) expired with no warning; there is no secure Telegram form for a GitHub key, so it sent Roma to a panel page
that wants the architect's sign-in on the phone. Roma (its Telegram 1409): «почему ты мне не открываешь специальную форму для ввода ключа
вместо этого пытаешься отправить на страницу … есть навык который запрещает это делать». Its proposal: a form kind `github` (the node's
key and an element's own key) like `openai`; the hint where to make a token; a guard against a key that may write to Fractera's
repository becoming the node's shared key (it makes the node an owner node — `lib/agent-kit/system-part.cjs` `ownerKeys` reads
`data/node/github/.env`, never an element's own key); a clock warning 7 days before the key's end.

My answer (4869): points 1–3 now, in the same release as 934; the clock (point 4) is a clock on every node — asked separately when the
form is ready (CLAUDE.md §6: no clock without the architect's word).

## 2. Substeps (each: what, where, proof)

**938-1 — the kind.** `lib/node/person-secrets.cjs` `describe`: `{ kind: 'github' }` (the node's key, the main agent only) and
`{ kind: 'github', element }` (an element's own key — that element or the main agent); an element asking `GITHUB_TOKEN` as `env` gets
this form (its key lives on the core's side, `tokenFile(id)`, never its `.env.local`). `where` = github.com/settings/tokens/new.
`scripts/ask-person.mjs --secret github [--element <id>]`.

**938-2 — the verdict before writing.** `lib/node/github-key-verdict.cjs`: the token's shape; GitHub's `/user` (401 → `token-rejected`,
no answer → `github-unreachable`); for the NODE's key — may it push to `Fractera/web4-node-starter-kit`? yes → `fractera-writer`,
nothing written, the way named (an element's own key, or a token without Fractera). The element's key is saved by `saveElementToken`.
`lib/node/person-secret-save.ts` `saveGithubSecret` → the receipt: login, may it write to the bound repository, its end date, the tail.

**938-3 — the three windows.** The Telegram form (`/api/node/secret-entry`), the Mini App's window (`lib/node/tg-app/page-window.cjs`,
`TELEGRAM_FORM`) and the panel's window (`components/architect/person-ask-secret.client.tsx`) show the GitHub words: what the key is
for, the hint (classic, `repo` + `workflow`), each refusal in plain words.

**938-4 — the skill.** `act-with-the-person`: the GitHub key's form is offered first, like OpenAI's (it travels to every server).

**938-5 — the row on the element's GitHub screen** (Roma 4872, 20:31, his photo of the custom Mini App's /tg/github «Не подключён ·
Подключить GitHub»: «То есть где-то в этой области появится [ввод ключа] своего репозитория так?»; my say-back 4873, card 2f1845fe
approved 20:42 on card 7684a62f after three 390-px mocks: «Это то что нужно»): 1) over «Подключить GitHub» a row «Ключ GitHub» — set or not, its GitHub account, its end date; 2) none or expired —
«Ввести» opens the secure form inside Telegram (a quiet request, like the element's «Ключи», 927/929), GitHub checks it; 3) it is the
ELEMENT's own key — for its repository only (an app of its own must never set the architect's node key; the owner verdict never reads
an element key); 4) with a key «Подключить GitHub» creates the private repository as now. Core: `/api/node/my-build` gets the key's
state and an act `key` → the form's one-time address; its `connect` gate takes `tokenFor(id)` (own key first, then the node's — the
job already does) instead of the node's key only. Template (custom, a release): the row on /tg/github; `act-for-the-person` learns
`--secret GITHUB_TOKEN` → the GitHub form.

## 3. Test checklist (marked when run)

- [x] a refused token (401) is not written, the form says why (negative) — test:github-key-form
- [x] a Fractera-writing token as the NODE's key is refused before writing; the same token as an element's own key is kept — test:github-key-form
- [x] the receipt names the login, the write right and the end date, never the token — test:github-key-form
- [x] an element's `env GITHUB_TOKEN` request becomes the GitHub form — test:github-key-form
- [x] live after the core build (26e98a5f): custom v0.3.285 + native v0.1.103 released by Roma's press (card 79097045), pinned; dqtfc took
  v0.3.285 (98780a3, prebuild RC=0, taken fb21d3f), deployed; its /tg/github at 390 px shows the row («пока работает общий ключ узла»,
  the button blue) — sent to Roma 4888
- [ ] the form from his phone: the row opens it, a bad key is refused (his try)
- [ ] the Telegram form at 390 px — a screenshot looked at, then shown to Roma before the release
