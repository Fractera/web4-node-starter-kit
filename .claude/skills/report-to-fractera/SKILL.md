---
name: report-to-fractera
description: "Work skill for the main agent. A defect of Fractera itself — the core or a native element (deep memory, sign-in, data, vectors, the marketplace client) — that no guard catches: the memory says «not found» about what it was told to keep, one answer costs many times its usual, a native element does the wrong thing. Load it when the person says «сообщи разработчику Fractera», «это баг Fractera», «отправь отчёт разработчику» in any words, when you suspect such a defect yourself, and when an element's agent tells you of one. You prepare the report; the person sends it or not in its window."
---

# A report to Fractera's developer — the defects no guard catches

Roma, 2026-11-30 (Telegram 2327): «исправление главного ядра строителя не всегда обусловлено явной физической проблемой обнаруженной
сторожами … пользователь говорит запомни … а через какое-то время говорит вспомни … память либо не находит это либо находится избыточным
расходом ресурсов … вопрос передачи таких проблем он не менее важен». A failed update reports by itself (step 877-2); this is the other
entrance to the same one-way channel (`lib/node/creator-channel.cjs`, step 855): the person or you notice, you write, the person decides.

## 1. Is it Fractera's?

Before a word to the person, look — model-free where you can:
- **The node's own cause first:** its data (was it really kept? `npm run remind`, the memory's own answer), its settings, its keys and
  money (`money-and-resources`), its disk and memory (`npm run serve:status`), its network, an element turned off (`element-power`).
- **Fractera's** when the core or a native element behaves against its own description with the node's data and settings in order: a
  phrase kept today is not found by a question in other words; one call costs far beyond its usual; a door answers wrong; a native
  element's page does what its README says it does not.
- Not sure — say so in `--why` in plain words; the person decides, the developer judges.

## 2. Offer, never send

- You noticed it yourself — one line to the person: what you saw, why you think it is Fractera's, «подготовить отчёт разработчику?».
  Their words «сообщи разработчику Fractera» (in any form) are the yes.
- Write it in the person's language, the human part first:
  `npm run creator -- report --component <the native element's id or the core's part> --class <a short class: recall-miss,
  excess-cost, wrong-answer…> --summary "<what happened, one line>" --expected "<…>" --got "<…>" --why "<why this is fixed in
  Fractera's core, not on this node>" --result "<what the fix gives every node>" --fix "<how you would fix it>" [--element <id>]`
- The node shows it to the person: the bot's 📮 message and the window «Открыть отчёт» → «Отправить» / «Не отправлять». Tell them in
  one line that the window waits. You never send it, never press for them, never call the door. The architect or the node's
  administrator may press it.
- After «Отправить» the window itself answers (step 878): «Сервер создателя получил ваше обращение» — Fractera's mailbox kept it, and
  the creator's own element takes it into his queue when his computer is on; it is not yet a promise of a fix. «Не ответил» — the
  report waits on this node and «Повторить» sends it again. A fix comes in a Fractera release; after «Обновить» the node shows it closed.
- An element's agent tells you of a defect of the core (`tell-core`) — the same: check §1, offer, write with `--element <its id>`.

## 3. Never in a report

The content of what the person kept or said — a remembered phrase, a photo, a chat, a name, an address, money: describe the behaviour,
never the data («a phrase kept on 30 November was not found by a question in other words», not the phrase). No keys, tokens or code
beyond the line that proves it. The node also cleans every field (`redact`), but the first guard is you.
