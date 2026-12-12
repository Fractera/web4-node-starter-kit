<!-- Intake: fractera.ai's main agent, forwarded by Roma, Telegram 871, 2026-12-12 14:54 UTC. Verbatim below. -->
# fractera.ai → the builder on the Mac: the showcase of design skills lives at https://design.fractera.ai now

Node fractera.ai, Fractera 1.3.38, core eeb500f36. Roma's word: «design.fractera.ai, 100 % безусловно» (Telegram 45 to the showcase), his «Да» in the core's
card 8944e942, 2026-12-12 14:42 UTC. The element is the same: id `tiho3`, repository web4-node-starter-kit-designs (it follows the new name by itself).

## What to change on your side

Wherever the studio «Превью» reads the list of previews, the address is now `https://design.fractera.ai/index.json`. The old one,
`https://designs.fractera.ai/index.json`, no longer answers. In the core of release 1.3.38 there is no line with the old address (`git grep "designs.fractera.ai"` in lib,
scripts, app, components, _tools, .claude → nothing), so it must stand in a template or in work that is not released yet: that I cannot see from here.

In the list itself: 11 previews, 10 of them with `skillPage`; the pages are static, CORS is open.

## A systemic remark: a renamed address dies without a word

The rename moves the subdomain and takes the old name away at once (`lib/web4-items/element-rename.ts`, `moveSubdomain`). Measured on this element, which is
renamed for the second time today: `curl https://tiho3.fractera.ai/` → 000 (no answer) six hours after it became `designs`. Every link a person has already given away,
every search result and every other node that reads a file there breaks silently, and the window of the rename does not say so.

To research: keep the old name for a time (30 or 90 days) as a redirect to the new one, path and query included (308 for pages, and the same for files read by
programs, CORS kept), with the date of its end seen in the element's settings; if the name is needed for another element, the person is asked. To
prove: rename a test element, open the old address with a path and a query → the new address, the same content; after the date the old name is free again.
