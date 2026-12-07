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
