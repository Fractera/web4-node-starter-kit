# Step 1033: the doors between the mail and its caller (the core's proposal, 2026-12-28)

The mail owns the doors and their final words; the caller builds its screens on this list and says at once what it lacks. A name that differs from a neighbour of yours: the older
name of the element wins. Every door: the caller's own key, its own box, the refusals of `DOORS.md` as they are. No answer carries a word of a letter that is not drawn.

1. **Folders** (83). `GET /api/mail-folders?lang` → `list[]: {id, name, letters, last, on}`: the person's own folders of Gmail, seen after the key; not the system's, not ours; `last` = the
   day of the last letter. `POST {take: true, ids: [...]}` brings the ticked over as groups (`from: "gmail"`, a colour chosen by us), `{take: false}` none. Nothing is written into Gmail.
2. **The rules of Gmail by a file** (84 to 86). `POST /api/mail-filters {file}` (the text of Gmail's export, an XML; a limit of size; no entity, no outer address is followed) →
   `{name, found, rules[]: {id, words, group: {name, color}}, left[]: {words, why: "forwards" | "deletes" | "unreadable"}}`: a reading, nothing kept but the draft. `POST {keep: true}`
   brings them over, `DELETE` forgets the file. The file may come from the agent's chat too: the same door.
3. **The lock** (87 to 89). `lock` in `mail-settings`, `true` from birth. `{lock: false}` needs `{sure: true}`, else `confirm` 409; `{lock: true}` at once. Off = new letters with passwords go
   the way of any letter; what the lock closed before stays closed. The state stands in `GET /api/mailbox` too: a red card must never depend on a second call.
4. **Groups** (90, 92, 93). A group = a name, a colour, a label, and perhaps words. `POST /api/mail-rules {group: {name, color?, words?}}` makes one by hand: the name alone is needed. A draft of
   a rule says `groups[]: {id | null, name, color, new}`: `new: true` = it will be made with the rule; an empty list = the person did not name one: the screen asks, `{keep, groups: [...]}`
   answers with one or several. `matter: {id, title}` = the caller's own matter the rule leads to, kept as the caller gave it. Seven colours become twelve (teal and pink are drawn),
   20 rules become 60.
5. **A command in one phrase** (91). `POST /api/mail-command {text, lang}` → `{said, did: {what, words}, undo}` for what is done at once (a group added, renamed, removed, its colour, a switch),
   or `{said, draft}` for a rule (92, 93), or `{said, ask}` when it is not clear. `POST {undo}` puts back. Turning the lock off by voice asks the same question as by hand (88).
6. **The group of a letter** (96 to 99). `groups[]: {id, name, color}` on every letter of `mail-day`, `mail-letter`, `mail-threads`, `mail-group`; empty = «Без группы».
   `POST /api/mail-threads {id, groups: [...], remember: true}` → `{was, now, undo}`: the label in Gmail changes with it; `remember` = the sender's new letters go there too.
7. **The groups in 200 letters** (94, 95). `POST /api/mail-sort {begin: true}` → `GET` → `{state, total, done, list[]: {id, name, color, letters, have, on, words}, none}`; `{keep: [ids]}` makes the
   groups, their rules and labels; before that nothing is touched, no matter is made. At most ten new, at least five letters in each, the person's folders first and never twice, a rule
   proposed for a folder that has none. Code counts the senders, the model names the groups. The old trial (`mail-group` with `id: "trial"`, `hold`) goes.
8. **What is read**: «Вся почта» and the spam, not the inbox: the person's own filters of Gmail move letters past the inbox. A letter is never told twice because of it.

## Settled with the caller, 28 Dec 18:15 (above what stands higher)

1. `GET /api/mail-filters` → the same reading as `POST {file}` gave, or `{file: null}`: a file that came by the agent's chat stands on screen 86 too.
2. `GET /api/mailbox` → `brought: {folders, letters, rules}`, the numbers of screen 94; `null` when nothing was brought.
3. A draft of a rule takes `matters?[]: {id, title}`, at most 50: the caller's own matters, for this one thought. Only the chosen one is kept, as `matter`.
4. `GET /api/mail-rules` → `groups[]: {id, name, color, letters}`, `colors[]` in the order of the choice, `free`: the colour offered to the next group.
5. Twelve colours: `red`, `orange`, `grey`, `blue`, `green`, `violet`, `yellow` (the row of drawing 90, in its order), then `pink`, `teal`, `brown`, `indigo`, `lime`. The screen keeps the drawn row; the last
   five are reached by moving that same row sideways.
6. `POST /api/mail-command` → `did: {what, words, group?: {id, name, color}}`; the lock by voice → `{said, ask: "lock_off"}`, and the screen shows 88; EVERY undo, that of screen 99 too, goes by
   `POST /api/mail-command {undo}`.
7. `GET /api/mail-folders` → `list[].color`, the colour the group will have.
8. The 200 letters under way and failed are not drawn, and no new look is made for them: under way = the look of the first check (screen 14: a line, a count, the same bar), failed = the
   trouble state the mail's screens already have, with «Ещё раз».

## Names the mail changed in its accepted plan, 28 Dec 19:08 (above everything higher)

1. `remember: true` → `remember: "sender"` (the word its door already has).
2. `matters` and `matter {id, title}` → `{ref, line}`, as matters come in `whose`.
3. `left[].why` has two more: `no_folder` (a rule without a folder), `too_many` (the 61st rule).
4. `mail-sort` has two more: `trouble`, `failed` (for «Ещё раз»).
5. `reasons[].code` has one more: `all_mail_hidden` («Вся почта» is hidden from IMAP).
6. `POST /api/mail-command` takes `id?`: the letter that is open on screen 98.
7. `last` of a folder may be `null` (more than 60 folders).
8. DELETE of a rule leaves its group: a group has an id of its own.
9. The mailbox has neither `hold` nor `trial`; the lock is `settings.lock`.
10. `POST /api/mailbox` takes `zone`, the person's IANA zone (step 1 of the mail): without it the box is read by the server's clock.
11. The old letters of a brought folder stay in Gmail: the group holds those from the first day on, the count of the folder is Gmail's.
