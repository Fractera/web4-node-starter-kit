# 911 — a question to the person never vanishes: it is a card with a button (INTAKE)

**Roma 3493 (2026-12-04 08:47, Telegram, verbatim):** «Я даже прочитать не успел, до конца твой ответ а он уже исчез в чате поэтому
запомни и внеси в инструкции которые должны быть обновлены везде каждый раз когда ты предлагаешь для ознакомления пользователя подобное
решение какое было выше и которое уже исчезло потому что оно было черновик Telegram то ты создаёшь кнопку по которой пользователь может
открыть и перейти в уведомления где он прочитает и при необходимости оставить инструкцию то есть те же самые уведомления где у нас щас
висят за требования по тестированию и они должны иметь такой же интерфейс понимаешь? Отдельно и сразу зафиксируют проблему иначе я не
успеваю читать то что ты мне отвечаешь больше часть действительно не имеет никакой ценности и она должна стираться это правильно но те
вещи когда ты обращаешься ко мне с вопросом или хочешь получить подтверждение должно содержать кнопку внизу каждого сообщения и не должны
исчезать из ленты. Сделай это прямо сейчас потом продолжай»

## The defect (one line, its cause)
My reply 3489 (the summary with the question about the 1.3.20 build) vanished 30 s after a later reply of the same turn: rule 639
(`lib/agent-kit/progress.cjs`, `keepLastOfTurn`) keeps only the last reply of a turn, and the reset ritual (skill `use-development-steps`
§2.3: «one line to the person» after the letter) sent a line after the summary — so a question was treated as an interim line.

## Applied at once (a law, use-development-steps §3)
- `lib/agent-kit/chat.md` — the Telegram manners every agent with a person gets (the main agent and every element, at its next session;
  no template release): a question, a confirmation request or a proposal to decide on is a card — `npm run ask-person -- "…" --answer`
  (core step 901: a field for text, voice, files; the answer wakes the asker); its Telegram message carries «📲 Открыть» and stays; a
  longer proposal goes as a file in the reply. No tail after the summary — a line about a reset included.

## Reused (paths that open)
- `scripts/ask-person.mjs`, `lib/node/person-asks.cjs` (text ≤ 400, why ≤ 300, hint ≤ 300, `--copy-text` ≤ 2800), `lib/node/person-asks-telegram.cjs`
  (the message stays; «📲 Открыть» opens the card's window when the node has HTTPS), the Pult's «Ждёт подтверждения» (`lib/node/tg-app/page.cjs`).
- The element's own `scripts/ask-person.mjs` of the templates has `--answer` (core step 901).

## Still to build (a plan with substeps, agreed before code)
1. A safety net in `progress.cjs`: a reply that asks (a question mark in its last paragraph) is never deleted — for an agent that forgets the card.
2. The reset ritual: the line to the person goes inside the summary (core skill `use-development-steps` §2.3; the element's
   `use-development-docs` the same) — the templates' copy rides with 910's template release.
3. A card that holds a whole proposal to read (longer than 400 characters, folded in the window) — if the file in the reply is not enough
   for Roma.
4. The proof: a question sent, a later interim line in the same turn — the question's message is still in the chat after 60 s (negative
   control: an interim line without a question vanishes).
