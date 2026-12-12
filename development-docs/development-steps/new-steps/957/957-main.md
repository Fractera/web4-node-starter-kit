# 957 — A renamed address keeps answering: the old name redirects to the new one for a time

Asked: fractera.ai's main agent, forwarded by Roma, Telegram 871, 2026-12-12 (intake `pre-steps/2026-12-12-showcase-address-and-rename-redirect.md`):
`tiho3.fractera.ai` → 000 six hours after it became `designs`, then `designs.fractera.ai` → 000 after it became `design`. Every link a person
gave away, every search result and every node reading a file there broke silently, and the rename window did not say so.

Serves: CLAUDE.md §2 «a link the person already gave away would die silently» — the same harm the tunnel law forbids, done by a rename.

## Today (code read 2026-12-12)
- `lib/web4-items/element-rename.ts` `followRename` → `lib/web4-items/element-subdomain.ts` `moveSubdomain`:
  - this computer (tunnel): the old hosts are removed from the tunnel's ingress and their DNS records deleted at once;
  - a dedicated server (`moveOnServer`): the old A records deleted, `name-up.mjs` rewrites nginx from the registry — the old name is gone.

## The plan (substeps; agreed with Roma before code)
1. **The record of retired names** — `data/node/retired-names.json`: `{ "<old host>": { id, to: "<new host>", since, until } }`, written by
   both roads instead of dropping the old names. 90 days (my pick of the letter's 30 or 90: search engines and messages live long).
   An element renamed twice keeps both old names, each pointing at the newest.
2. **This computer** — the old host stays in the tunnel's ingress and points at the core; `proxy.ts`: a Host found in the record →
   **308** to `https://<new host><same path and query>`, with `Access-Control-Allow-Origin: *` on the redirect (a program reading
   `index.json` follows it); `OPTIONS` answered 204 with the CORS headers (a preflight never follows a redirect).
3. **A dedicated server** — the old A records stay; nginx gets a server block per old name: `return 308 https://<new>$request_uri;`
   with the CORS header; the certificate keeps the old names until `until`.
4. **The end** — no timer (CLAUDE.md §6): an expired name is dropped on the next write of the names (a rename, `name-up`, the tunnel's
   ingress refresh, the core's start). A rename that wants a retired name before its end is refused with the person's question «освободить
   <name> сейчас? ссылки на него перестанут работать» (a card).
5. **Seen by the person** — the element's address page and the rename window: «Старый адрес <name> ведёт сюда до <date>» and «Освободить
   сейчас». Names already lost before 957 (tiho3, designs on fractera.ai): `npm run address -- keep-old <id> <old name>` puts them back
   into the record, their DNS record and the redirect.
6. **Proofs** — two planes: (a) here, a test element renamed: the old address with a path and a query → 308 → the new address, the same
   content; `index.json` through the old name read by `fetch` from another origin; negative: an expired record → the old name answers
   nothing and the name is free; (b) the server road by its test with the nginx config text, then live on fractera.ai after the release:
   `designs.fractera.ai/antislop-ui/?x=1` → `design.fractera.ai/antislop-ui/?x=1`.

## Not in it
- An element's own domain (a domain of its own, not a subdomain of the node) — its move is the person's, as today.
