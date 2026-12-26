# 1004 — the day theme only, in every app

**His words** (Roma, 2026-12-23 10:38, the card 97418a65 of kub97): «У меня есть просьба я ей уже раньше озвучивал но её нужно принести через
все приложения. Не нужно использовать ночную тему все скриншоты которые ты мне создаешь и присылаешь должны существовать только в дневной теме
и переключение на ночную тему текущий версии давай уберём вообще». Before that, 17 Dec: «тёмная тема в чате и делах строго запрещена».

**Goal:** no person sees a night screen of ours and nobody is offered a switch to it: the site, the Mini App (Telegram's own dark mode too), the
sign-in pages, the Pult. The dark palette stays in the design tokens, unused: «в текущей версии» — it may come back, and an element's design
skill writes both halves.

**One place decides.** The theme is `light` in `components/shell/` (the script before the first paint and the provider); no cookie, no
`prefers-color-scheme`, no env brings `.dark`; the switch is gone from the shell; the Mini App's bridge takes no dark colours from Telegram.

## Substeps
1. **The custom template** (rides in v0.3.328): `shell-init`, `theme-provider`, `shell-toggles`, the bridge, the map part, the pages drawn by the
   server (`lib/auth/temporary-address.page.ts`), the switch `themeToggle` of PLATFORM-CONFIG — read, drawn nowhere. The guard
   `check-tg-light` grows from a matter's screen to every screen.
   *Proof:* a browser with a dark system, a kept `fractera-theme=dark` cookie and Telegram's dark parameters: the page, the home of the Mini App,
   a matter and the sign-in page are light. *Negative:* the same browser on today's main is dark.
2. **The native template:** the same files.
3. **The core — DONE 2026-12-26** (`completed-steps/1004-3.md`; rides in the next core build): the same two files; the Pult and the windows of `lib/node/tg-app/*.cjs`, `lib/node/join/page.cjs`, `api/node/{market/check,
   secret-entry,study/consent}`, `lib/auth/sign-in-closed.mjs`; CONFIG's switch and the words about it (glossary, «How it works»). Goes live with
   the next core build, on his «да».
4. **Stills and `eyes`:** light only; `--dark` of `eyes` stays for a design skill's own check, never for a picture to him.

**Not touched:** an element's own design pass (its tokens keep both halves); Telegram's own frame around the Mini App.

## Found in the custom template (2026-12-23, read whole; the core has the same two files)
- `components/shell/shell-init.tsx` — the script before the first paint: cookie `fractera-theme` → else `NEXT_PUBLIC_DEFAULT_THEME ?? "dark"` (the
  template's default is DARK, the core's is light) → `system`. Decision: `ThemeInit` only takes `.dark` off; no cookie, no env, no media query.
- `components/shell/theme-provider.client.tsx` — modes `system|light|dark`, `cycleTheme`. Decision: `useTheme()` answers `light`; at mount
  `lightOnly()` (`lib/tg-light-only.mjs`, a MutationObserver that keeps `.dark` off <html>) — once for every page, not in a matter's screen only.
- `components/shell/shell-toggles.client.tsx` — `ThemeToggle`, drawn by `project-footer.tsx`. Decision: gone. `themeToggle` of PLATFORM-CONFIG
  (`schema.json`, `defaults.json`, `config/platform-config.*`, `lib/shell/site-shell-data.ts`) stays readable — the core's CONFIG sends it — and
  draws nothing; its row leaves the settings editor (`admin/_components/site-settings-editors/editor-words.i18n.ts`).
- `components/tg/tg-bridge.client.tsx` `applyTheme` — Telegram's colours by their background's luminance. Decision: a dark set is not applied at
  all (no `data-tg-theme`, no `--tg-theme-*`), the Mini App's own light tokens stand; a light set is applied as today.
- `styles/globals.css` 1172–1260 — the dark rules of `[data-tg-app]` become unreachable: deleted, with the `:not(:has([data-tg-file]))` cuts they
  needed; `:root { color-scheme: light }`. `components/maps/street-map.client.tsx:76` reads the same marks — light by itself.
- `app/[lang]/layout.tsx:75` — `themeColor` for light only, `colorScheme: "light"` in `viewport`. `lib/auth/temporary-address.page.ts:35` — its dark
  media rule goes.
- `scripts/check-tg-light.mjs` — from «a matter's screen» to «every screen»: no rule of globals.css gives a dark look to `[data-tg-app]`, nothing in
  `components/shell` or `components/tg` adds `.dark`, the provider calls `lightOnly()`; `--spoil` keeps a breach for each.
- `useTheme` is read nowhere else in the template (grep of 2026-12-23).
