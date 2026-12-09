# 940 — the bot's name and username: the person's, kept, and a fresh username by one press

Source: Roma, Telegram 113–114, 2026-12-09 18:51 (a server's Telegram activation he could not finish; he says he asked before and I
missed it). Status: SAY-BACK SENT, nothing built until his yes.

## The problem in Roma's words (short)
On an element's «Telegram» tab he changes «Имя пользователя» in its field — no «Сохранить» appears. What he typed is kept nowhere, so the
node goes on using the old identifier, and Telegram «remembers» the old one: he makes the bot under one identifier and the activation
goes to another. He wants: a button «сгенерировать новое имя пользователя» (a new code instead of typing); typing by hand — the bot's
NAME only.

## What the code says (read 2026-12-09, core 3b163ce1)
1. The fields are `CopyRow … editable` (components/auth/setup-ladder.client.tsx): the typed text lives only in the page — no save; a
   reload brings back the node's suggestion. «Копировать» copies what stands in the field now.
2. The suggestion is FIXED for the element on this node for good: `Fractera_<address>_<node code>_bot`
   (`app/[lang]/(architectLayer)/architect/[item]/_agent-kit/server/telegram.cjs`, `suggestion()`; the node code in
   `data/node-code.json`). Once a bot was made with it — or Telegram keeps it after a deletion — every visit offers a username that is
   no longer free, and nothing offers another.
3. The activation link `t.me/<bot>?start=<mark>` is built from the bot of the SAVED TOKEN (Telegram's getMe), never from the field —
   so it always points at the bot the token belongs to. If that bot is not the one the person just made under the new username, the
   cause is the token pasted (an older bot's) — the page never says which bot the token is, next to what the person intended.
4. The Pult's factory path (`lib/node/bot-factory.cjs` `link`) makes its own username on the node side — the tab's field never reaches it.

## What is built (after the yes)
- a. The suggestion becomes a RECORD of the element on the node (`data/services/<id>/bot-suggestion.json`): name + username. The page,
  the BotFather instructions, the Pult's factory link and the copy buttons all read it — one truth.
- b. «Имя» — editable, saved on blur/Enter (a small «Сохранено ✓»), 1–64 characters.
- c. «Имя пользователя» — read-only, with «🔄 Новое имя пользователя»: a fresh random tail, checked against Telegram's public page
  (`t.me/<username>` — a taken one answers with a bot's page) before it is shown; saved at once.
- d. After the token: the page says «Токен от бота @X» and, when X ≠ the kept username, one line «Это не тот бот, что вы создавали
  (@Y) — вставьте токен бота @Y или продолжите с @X». The activation keeps using the token's bot (the only bot the node can talk to).
- e. The same in the Pult's bot setup (lib/node/tg-app/bot-setup.cjs) and the install window (scripts/install-window.mjs `suggestedBot`).
- Proof: unit tests (the record, the fresh tail, the mismatch line; negatives), a screenshot 390 px of the tab for Roma before a release.

## Open question for Roma (one)
Which screen gave the old address — the element's «Telegram» tab in the panel, or the Pult in Telegram? (The fix covers both.)
