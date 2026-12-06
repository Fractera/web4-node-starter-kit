# 917 — where every event happened, the four orders of Projects, the matter card in the approved look (DONE)

**Roma, Telegram 4026 (2026-12-06):** every event is tied to a place — «расскажи мне о всех встречах а точнее где они происходили…».
**4030:** a map button on a step; **4032, 4034:** the top tabs everywhere, «Последние» instead of «Все», «Рядом» from the first or the last
event; **4043:** «Превосходно! В работу»; **4056:** the timeline in the approved card look. Released in Fractera 1.3.25 (custom v0.3.267).

## What was built
- **Places** (workshop `d3d4139`, lib/projects/places.mjs + test): the track `tg_places` from the Mini App's LocationManager (the official
  Telegram plugin drops location messages — measured in its code), `tg_event_places`, a step placed by the nearest point in time (±3 h),
  `--place "<their name>"`, «Отметить место здесь», the mode «где я был» press|open (default press).
- **Four orders on every screen** (sort-order.ts, one rule for server and islands): 🔥 Актуальные (default) · 🕘 Последние · 📈 Популярные ·
  📍 Рядом, the active labelled; «Рядом» from the first or the last event in a small window, remembered.
- **«📍 На карте»:** Google Maps URL by openLink, or the place in the chat through the element's bot.
- **The matter card** (core `77faf141`, tool thread-timeline 1.3.1; workshop `87d1205`): every step its own card (status dot, story
  label, time, title, what came back, the result as points, media, place, status chip); the next contact tinted and ringed with
  «Другое время» and «Не напоминать» through the door `tg/api/next` on lib/projects/next.mjs, shared with the agent's `quiet`; tones are
  roles (`--timeline-*`). Core `73224158` (tool 1.2.0, the place line) and the skill `proactivity`: every step has a place.

## Proofs (two planes)
1. places.test and next.test (6/6, negative controls) in the template's prebuild RC=0; the core's tools and parts maps.
2. The stand: «Рядом» distances by the door (0 m, 3 062 m from=first), «Через 3 дня» moved the entry in place with its mode kept and a
   decided step, «Не напоминать» → waiting, no next entry. Live on dqtfc «Рома 2» (12:50): «Рядом» 370 m from a near point, 1 053 km
   from Madrid (Telegram's side stubbed by logs/918-proof-near.mjs).
**Surfaces seen:** logs/eyes/917-home917.png logs/eyes/917-group917.png logs/eyes/917-item917.png logs/eyes/917-item-popular.png logs/eyes/917-life917.png logs/eyes/917-file-place.png logs/eyes/917-8-card-light.png logs/eyes/917-8-card-dark.png logs/eyes/917-8-other-time.png logs/eyes/917-8-quiet.png logs/eyes/918-proof-near.png — the four orders on home, group and item, a step with its place, the card in both themes, the two buttons, «Рядом» live.

**Not proven:** a point from a real phone's LocationManager (the stub stood in). **Mistakes.** «Рядом» opened its window on the first
press — found live, fixed as 918-5; tool 1.3.0 refused by the template's `no-manual-dark` (`dark:` colours) — 1.3.1.
**Evolution of skills:** `proactivity` — every step has a place. **Parts born here:** none new (the tool's version grew).
