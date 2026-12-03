# The bot instructions of root, native and custom against the node's width (step 901-4, 2026-12-03)

Roma 3082: «Проверить что инструкции Telegram бота кастомного элемента / корня / нативного шаблона соответствует широте инструкции узла».

## What an element's bot reads
An element's agent in Telegram reads three things: its `CLAUDE.md` (one source, `lib/instructions/element/element-instruction.src.md`,
two variants: custom and native), the soul's element part, and the node's hard commands (`lib/agent-kit/commands.json`). The kit injects
the last two into every session the same way, so the only part that can differ is `CLAUDE.md` and the element's skills.

## Measured
- The custom template (`fractera-custom-item-starter` v0.3.260) and the native template (`fractera-native-item-starter` v0.1.96) are
  the rendered variants exactly: `diff` of sections 1–11 against `npm run instruction:element -- render custom|native`, 0 lines.
- **Root lags.** `fractera-root-starter` v3.0.71 (root's repository, the registry's pin) differs from the custom variant in 16 lines. It
  does not have:
  1. the claimed-card law (core 893). A card closes only by a checked success, the press says «Проверяю…», then `ask-person -- done|again`.
     Root still says «the person's «Готово» wakes you»;
  2. the secret-form law (2026-12-02): offer the secure form first, the Telegram button «Ввести здесь, в Telegram»;
  3. the alive work answer (the soul's voice; a result kept in the same turn);
  4. the Pult (`Пульт` 0 mentions), proactivity (0);
  5. **its Mini App.** Root has no `app/[lang]/(protectedLayer)/tg/` (0 files), so `lib/node/tg-menu.cjs` `elementTarget` gives its bot
     the command menu, not an app. The custom template has the whole `/tg` branch.
  Cause: law 734-1 gives root the CUSTOM variant like every custom element, but root lives in its own repository. A custom template
  release reaches the custom elements born from that template, and it never reaches root.
- Width, the node vs the element variants (counts of the concept in node `CLAUDE.md` / custom / native / root):
  i2i 9/10/8/10 — present in all three (**the negative control**: a shared rule is found where it is); need-ladder 17/7/7/7; marketplace
  7/3/2/3; provider rules 3/1/1/1; scripts law 3/2/2/2; product quiz 6/3/3/3; cron 6/7/6/7; skills_find, parts_find, ultracode — in all.
  «deep memory», the notice door, the wall and humanizer are 0 in `CLAUDE.md` of the elements but live in their skills and modes:
  `use-own-stores`, the cron skill + `lib/cron/notice.ts`, `.claude/node-knowledge/local-node.md` (custom), `humanizer` +
  `.claude/modes/build-texts.md`.
  Main-agent-only by design and correctly absent in elements: colour marks, the bot factory, the core's self-review journal. The native
  variant has no Lagrix and no `/tg`: natives are not on the network and their app is drawn by the core (853).

## Proposals (none applied; templates change only through `release-template` after Roma's yes)
1. **Bring root up to the custom template.** Write the custom variant into root's repository and give it the `/tg` branch. Release
   root's tag and pin it, as with any custom element. Measure the `/tg` button with root's bot after the pin.
2. **Close the cause.** The custom release recipe (`release-template`) gets one more line: root takes the same rollout as a born custom
   element. Otherwise root falls behind again on the next release.
3. Nothing for the custom and native variants: they are as wide as the node, apart from what belongs to the main agent alone.
