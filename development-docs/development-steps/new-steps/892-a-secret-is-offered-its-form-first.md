# 892 — a key, token or password: the agent offers its secure form FIRST (Roma, 2026-12-02; INTAKE → plan at effort max, then build at high)

## Roma's words (Telegram, verbatim)
- 2817 (11:37): «Так хорошо сейчас я хочу ввести ключ дай мне форму ввода, положу сюда прямо в чат я же правильно тебя понимаю у нас есть
  специальная форма которой доставит этот ключ переменное окружение согласно всем стандартам?»
- 2820 (11:40): «… можем ли мы изменения инструкции таким образом чтобы ты изначально рекомендовал вводить различные ключи, токены и тому
  подобные вещи подобным образом. Мне кажется если бы я тебе сейчас об этом не напомнил ты мог бы и не знать или забыть о том что у тебя
  существует такой функционал но буквально я хочу чтобы ответ звучал примерно так: бла-бла-бла если вы можете прямо сейчас обновить
  бла-бла-бла я выведу вам защищенные форму для передачи ключа в переменной окружение прямо из этого чата. Почему это безопасно? Можете
  спросить я отвечу. – – Я думаю что тебе нужно сейчас провести анализ нашей архитектуры именно архитектуры твоейнавыков инструкций и тому
  подобное может Hook, и в равной степени инструментов для стартового нормативного шаблона и стартового кастового шаблона все они должны
  увидеть эти вещи в разной степени.»
- 2824 (11:43): «Хорошо я удалил Рома и Приступай пожалуйста к строительству. Создай план порекомендую для создания плана переключиться на
  максимальное усилия как только план будет создан возвращайся на текущее усилия и и его реализуй я жду»
- Also 2822–2824: «Рома» (zkya7) is DELETED by Roma; the only bench is «Рома 2» = dqtfc (born from custom v0.3.256, four green readiness
  lines, no Telegram bot yet). The scheme of 2726 stands: the bench first, the templates are made from it.

## My analysis, sent to Roma 2821 (facts, read 2026-12-02)
What exists:
- The core: the hard command «openai key» → `npm run openai-key` = a window in the panel AND a Telegram button «Ввести здесь, в
  Telegram» (a masked form; OpenAI checks the key, only a working one is kept; a key pasted in the chat anyway: checked, kept, the message
  deleted). `ask-person --secret server-root|element-admin` (scripts/ask-person.mjs). The door `app/api/node/secret-entry/route.ts`
  (kinds: openai, element-admin, an element's own NAME).
- Elements: `npm run ask-person -- "…" --secret <NAME> --where <https page>` (element skill `ask-core`, «A key of yours»; CLAUDE.md §7 of
  both templates) → the core writes it into the element's key file and restarts it; the agent never sees it.
- The guard: `lib/agent-kit/window-guard.cjs` + `.claude/hooks/window-guard.mjs` refuse an answer that asks a person's act (a key, a
  token, a password, a `!` command) without a window — ONLY in the core's own sessions (`.claude/settings.json` of the core).
- The core skill `act-with-the-person` §«A secret is typed in the window» lists the kinds; refused there: the node's and sign-in keys,
  NEXT_PUBLIC_*, Stripe, OpenAI — «their own screens».
Gaps:
1. Nobody OFFERS the form first: the rules only forbid a chat line; no sentence says «a key is needed → in the same answer offer the secure
   form» with Roma's wording and a ready answer to «why is it safe?».
2. No single map «which secret → which form» (OpenAI → `npm run openai-key`; an element's own key: Exa, Google, Resend… → `ask-person
   --secret`; a server's root password → `--secret server-root`; Stripe → its element's screen; GitHub → `build/github`; …).
3. Elements have no window guard: their sessions are started by the bridge without it, so an element agent may ask a key in the chat.
4. An element's `--secret` window opens only in the panel; in Telegram it says «typed only in the window», no «Ввести здесь, в Telegram»
   button like OpenAI's — Roma's «прямо из этого чата» does not work for elements.
My proposal (2821): the rule with his wording + the «why safe» answer in my instruction, the element instruction and the skills; the map of
secrets in one skill for the core and both templates; the same guard for elements; the Telegram button for every element key.

## Order (Roma 2726, 2824)
Plan at effort max → back to high → build: the core first, then the bench «Рома 2» (dqtfc) takes it (template offer or its own agent),
then the custom and native templates (Roma's script). A change to CLAUDE.md §1–8 is the owner's word: Roma is the owner, 2820 is it —
`npm run check:instruction -- --seal` after the edit.
