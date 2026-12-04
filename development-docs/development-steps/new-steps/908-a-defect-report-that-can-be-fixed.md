# 908 — a defect report that can be fixed: two layers by a standard, no cut, and the builder's four buttons (INTAKE + PLAN)

**Roma 3440 (2026-12-04 01:10, Telegram, verbatim):** «До нового выпуска попрошу еще сделать анализ этого: //Хочу провести разбор процесса
того как элементы или ядро другого узла информирует строителя о обнаруженной проблеме о том как её надо решать. На сегодня этот процесс не
выдерживает никакой критики. Дело в том что в процессе формирования проблемы на стороне сервера другого пользователя формируется описание
которое в большинстве своем является непригодным для полного обнаружения и исправления ошибки складывается впечатление что передача задание
в работу ограничена каким-то объемом символов что является абсолютно неприемлемым в итоге на основе анализа все переданные сообщения из
другого сервера не были запущены в работу веду их явно неудовлетворительного описания. О чем я думаю прежде всего передача информации должна
идти в двух форматах это короткое человеческое описание проблемы а оно действительно должно быть достаточно компактный и полные описание
проблемы включающая в себя наверняка существующей в сети интернет или в культуре разработки навык который обычно я думаю должен
использоваться в крупных компаниях тебе надо поискать либо в интернете либо среди навыков о том как следует правильно создавать описание
проблемы и именно согласно этого стандарта описание должно создаваться и проходить все сторожи. Оно может быть сколько угодно объемным,
обязательно включать в себя: краткое описание проблемы для человека технические описания проблемы: как проблема себя обнаружила, что этому
предшествовало, что должно было получиться в итоге а что в итоге не получилось что на это повлияло, что сопровождала эту проблему, на что
стоит обратить внимание, почему сервер посчитал эту проблему важной и системной. В предложении об отправке этой проблемы на стороне сервера
должно быть та самая человеческая описание и когда проблема приходит к строителю а оно также попадает в уведомление где также должно считать
нормальные понятный человеческое описание а уже на странице разбора там должно быть возможность раскрыть и прочитать полный текст проблемы в
том числе при этом максимальное раскрытие карточки на той странице не должно превышать высоту 600 пикселей и разумеется текста там больше
поэтому в полном описании должна существовать прокрутка внутри этой области. Отдельно следует провести исследование процедуры работы
активации этих исправлений на стороне строителя и кнопки должны быть другие: – исследовать проблему после исследования агент должен
предложить резюме подтверждается проблема не подтверждается и степенью важности – поставить в очередь исправлений – запустить в работу –
выпустить опубликовать решение. – – Как ты понял мою задачу скажи почему меня это беспокоит? Что ты считаешь в этом наиболее важным? В какой
последовательности будешь решать? Строй план и делай»

## Measured (2026-12-04 ~01:20)

- **The cut is real:** `lib/node/creator-channel.cjs` `report()` runs every field through `redact(r[f], 1200, …)` — each field is cut at
  1200 characters with «…». The receiving door `app/api/creator/report/route.ts` refuses a body over 32 KB (413), and the sender files a
  413 under `refused/` for good (never retried).
- **No standard, no gate:** only `component`, `errorClass`, `summary` are required; `timeline/expected/got/why/result/fix` are optional
  one-line CLI arguments (`npm run creator -- report --summary "…"`) — a shell argument, so the agent writes short by nature.
- **One layer:** `text()` glues every field into one wall — the bot's 📮 message, the sender's window and the builder's desk show the
  same wall; there is no human line apart from the technical body.
- **The builder:** the desk k9u76 «Обращения узлов» (native element, the creator's computer only) pulls the mailbox, lists appeals and
  has «В работу» (hands an appeal to the core's main agent). No investigate stage, no verdict (confirmed / not, severity), no fix
  queue, no release link — the way back exists only as `lib/node/creator-fixed.json` (a release closes a fingerprint).
- **The standard (primary source, Mozilla's Bugzilla «Bug writing guidelines», bugzilla.mozilla.org/page.cgi?id=bug-writing.html):** a
  clear unique summary; precise steps to reproduce («the most important part»); expected and actual results; facts kept apart from
  speculation; one defect per report. Roma's own list adds: how it showed itself, what preceded, what influenced, what accompanied,
  what to watch, why the server judged it important and systemic. The skills catalog has no bug-report-writing skill (skills_find:
  debugging methods only — obra/superpowers systematic-debugging, addyosmani debugging-and-error-recovery; their reproduce → localise
  → root cause order shapes the builder's «Исследовать»).

## Plan (his «Строй план и делай» is the yes to the plan; the build is a separate yes, law 3319)

- **908-1 The report, two layers, by the standard (sender, core).** `human` — 1–3 plain sentences (40–400 chars) for the window and
  every notification. `full` — Markdown with fixed sections: Кратко · Как проявилась · Что предшествовало (шаги воспроизведения) ·
  Ожидалось · Получилось · Что повлияло (среда: core, templates, element, machine) · Что сопровождало (log lines, redacted) · На что
  обратить внимание · Почему важно и системно (почему не сам узел) · Факты / догадки · Предложение исправления. No per-field cut (redact
  without a length; the whole report ≤ 200 KB); `--file <md>` for the full text. The door's MAX 32 KB → 256 KB; a 413 stays in the queue
  (the receiver is older), never `refused/`.
- **908-2 The gate.** `report()` refuses a main-agent report without `human` or without a required section, or a section thinner than
  its minimum — with the names of what is missing (the agent rewrites, the person never sees a thin one). The trigger's report (a failed
  build) fills its sections from the build log. Skill `report-to-fractera` rewritten with the template and one good example.
- **908-3 The sender's eyes.** The bot's 📮 message and the panel window: the human line + «Открыть полный текст»; the full text in the
  window, scrolled inside.
- **908-4 The builder.** The core: the appeal's stages and the verdict — `npm run appeal -- verdict <name> confirmed|not-confirmed
  --severity critical|high|medium|low --resume "…"` (the main agent after «Исследовать»), `queue`, `start`, `released <commit>` (writes
  `creator-fixed.json`, the sender sees «closed»). The desk k9u76 (its own agent, by `npm run task`): the notification with the human
  line; the card expands to at most 600 px, the full text scrolls inside; four buttons — «Исследовать» → «В очередь исправлений» →
  «Запустить в работу» → «Выпустить решение», each enabled by the stage before.
- **908-5 Proofs.** creator-channel.test: a 20 000-character report arrives whole (negative: a thin one refused with the missing
  sections); the door takes 200 KB (negative: 300 KB → 413 kept in the queue); the desk's card by `npm run eyes` (≤ 600 px, scroll
  inside); one live appeal from aifa.dev end to end after the release.
- **Order:** 908-1 → 908-2 → 908-3 (servers start writing good reports the day they update) → 908-4 (core doors, then the desk's task)
  → 908-5; one core build + release 1.3.20 together with 907, after Roma's yes. fractera.ai updates first (its mailbox's door must take
  the bigger body before any sender does).
