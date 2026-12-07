# 926 — the farewell written before the weekly limit ends, sent by a script

aifa.dev's main agent, 2026-12-07 (file 2026-12-07-from-aifa-dev-limit-farewell.md, Roma 4440) and Roma 4441: «генерировать прощальное
сообщения заранее а отправлять его с помощью скрипта тогда когда приходит сообщение о том что лимит исчерпан … если исчерпан будет
недельный лимит то подставлять … сообщение … приготовлено заранее».

Shape to say back BEFORE code:
1. The node already measures each element's limits (`npm run where`). When an element's WEEKLY use crosses a threshold (80 %) — once per
   weekly cycle — the node gives its agent one short job (lightest model): write your farewell for your person into your own file
   (`data/farewell.json`: text, language, written at), in your voice and the person's language, unlike your earlier ones (the node
   passes the last ones); it must say when you come back is filled in later by the script, and that their matters and reminders stay.
2. When the node sees «weekly limit hit» with the reset more than 24 h away, a SCRIPT (no model) sends that prepared text to the
   element's bot, adding the return date and hour in the person's zone and Anthropic's page for more usage — the agent's own words.
   No file → nothing is sent (honest silence; never the node's text as the agent's).
3. aifa's defect: `limit-resume` waits for the later of the two resets; with the weekly limit above 99 % it wakes nobody.
4. The return: after the weekly reset the agent greets the person itself and goes on (existing resume, now correct by 3).
Proof: a test element with a faked measurement → the job at 80 %, once; the hit → the script's message in its bot; the 5-hour reset with
the week at 99 % wakes nobody.
