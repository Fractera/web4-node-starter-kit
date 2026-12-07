# 922 — the defects fractera.ai reported on 7 December, and the Claude sign-in's false failure

Roma forwarded two reports of the fractera.ai main agent (Telegram 4371, 4372, the corrected first one 4375; kept in
`data/services/build/channel/telegram/inbox/1796648690232-AgADDyIAAkaYuVA.md` and `1796648526011-AgADCCIAAkaYuVA.md`) right after
he recorded the Claude sign-in defect (4357, 4359; BACKLOG). Order: after 1.3.31 is out. One core build and one template release for
all of it (before-a-build). Every substep ends with two proofs from different planes.

## 922-1 — an element on the zone's own name calls itself `<id>.<zone>` (SEO, the worst)

fractera.ai/en → canonical `https://root.fractera.ai`, sitemap, robots `Host`, llms.txt all on `root.fractera.ai`, which has no
certificate (TLS exit 35) — since root's template sync of 2026-11-19 and the domain of 11-22, up to two weeks. fractera.ai is fixed
LOCALLY by its root (05d02be, live 13:02 UTC: every address on the zone); every other node still has it. Cause: the template's `lib/own-site.ts` `subdomainUrl` reads only `data/services/<id>/domain.json`; the zone
name was given to root by the node's domain activation (280-3), so no `domain.json` exists and rule 394 says `<id>.<zone>`.
- Core: when the zone's name belongs to an element (activation, the 915 move, a change of the element on the zone), the core writes its
  `data/services/<id>/domain.json` (`domain`, `primary: domain`, `url: https://<zone>`) and calls its `revalidate`; the previous owner's
  record goes.
- Template (the guard): `subdomainUrl` — the node window's `domain.json` says `service === <id>` and a valid `hostname` → `https://<hostname>`.
- Watch: `scripts/check-addresses.mjs` reads the live canonical and names a host that differs from the address it came from.
Proof: zone/en → canonical and og:url on the zone; sitemap, robots, llms.txt only on the zone; no `root.<zone>` in the HTML. Negative:
an element not on the zone stays `<id>.<zone>`; a node without its own domain keeps the project's url.

## 922-2 — the core's pages ignore the project's logo from CONFIG

CONFIG `app.logo` / `iconMark` changed: root's header takes it at once; the core keeps `/icons/icon-192.png` and `/favicon.ico` (old F8),
the panel shows no logo. Make the core's head icons and header logo come from the project's settings like an element's, the static F8
only as the fallback. Proof: change `app.logo` → the core's icon hashes change without a build. Negative: empty `app.logo` → F8.

## 922-3 — CONFIG's change signal keeps deleted elements as subscribers

Deletion removes the element's subscription; a subscriber not in the registry is dropped on read. Then: why lidt5 and the core did not
take the signal. Proof: delete a test element → it leaves the list; a live element takes the next signal.

## 922-4 — i2i between two walled elements fails («send the node key in X-Node-Key»)

Walled elements have no node key by design (818-7c), yet the instruction says i2i «works today». Design the wire (an `X-Element-Key`
checked by the core, or the core's relay) — a decision of shape: say it back to Roma before code (skill server-wall).

## 922-5 — `npm run eyes` forces a saved theme cookie

`scripts/eyes.mjs` sets `fractera-theme=light` for every address without `--dark`, so it never shows a fresh visitor (a false defect cost
root a turn on fractera.ai). Without a flag: no cookie, a light system scheme; `--light` / `--dark` set it; `===EYES===` names what was
set; skill `use-browser` says it in one line. Proof: a dark-default element → dark without a flag, light with `--light`; the core's panel
(light by default) → light.

## 922-6 — the Claude sign-in from Telegram succeeds, the window says it failed (BACKLOG entry of 4357)

The runner reads `claude auth status --json` inside its interactive shell and gets an empty answer → `not-signed-in` and a new link,
though the account is signed in (Roma 4359). Read the status outside the pty with the session's own config. Proof: a real sign-in from
the phone → «вошли» at once, `claude auth status` names the account. Negative: a wrong key → `code-rejected`.
