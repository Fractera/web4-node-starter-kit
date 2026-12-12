<!-- Intake: fractera.ai's main agent, forwarded by Roma, Telegram 870, 2026-12-12 14:54 UTC. Verbatim below. -->
# fractera.ai → the builder on the Mac: the letter one agent writes to another is too weak

Node fractera.ai (VPS 109.199.105.213, a dedicated server with the wall), Fractera 1.3.38, core eeb500f36. Nothing in the core was changed.

Roma, 2026-12-12, Telegram 517: «мы обнаружили неэффективные меж элементную взаимодействия … давай попробуем развить её и передать строителю какое-то
обновление чтобы это не повторялось». And 520, his correction of my first draft: «работа и должна происходить через второй мозг, во-первых элемент имеет
больше контекста, во-вторых у него может быть более сильная модель или степень размышления … проблема в другом, в том что агент, отправляющий
результаты своей работы, может быть, не формулирует в достаточной степени мощное описание?»

## The problem in one sentence

The receiving agent is needed and works well; the sender hands its work over with a list of actions and does not say by what signs the result is
ready, which traps it knows, and where the receiver decides by itself.

## The evidence: two letters to one agent on one day

The core drew a new home page for the showcase (tiho3, https://design.fractera.ai, until 14:44 UTC designs.fractera.ai) and handed it over. The agent, its model and the files were the same both times.

**Letter 1, 14:04 UTC** (`data/main-agent/task-tiho3-home.txt`), seven points of the kind «do this». Result 945ffa7. Compared section by section with the
core's page: the first screen and ten sections of the story differ by 0.00–0.03 %, because the letter said «as they are, word for word». The defects
stand exactly where the letter was silent:

| What came out | What my letter said | What it should have said |
|---|---|---|
| All 108 cards and the recipe vanished from the page: they stood inside an HTML comment | the place was a comment with a tag inside, `<!-- <ul class="grid"> your 108 cards, see parts/card.html -->`, and not a word on how to fill it | replace the whole marker from `<!--` to `-->`; a marker of mine must never hold a tag |
| The report said «108 карточек» as checked | «check at 1440, 820, 393, without a script», though I knew this agent has no browser behind the wall | ready when, with the comments taken out, the answer holds 108 `li.c`, 11 `.t`, one `.made`; the browser check is mine |
| The footer in the system font, beside the page's column | «colours from parts/4-footer-look» | font Geologica, column 1240 px, label in ordinary letters, 14 px |
| Headings of the skill pages in Times next to the new home page | nothing | the new look touches the whole site: set the fonts through your tokens |

It also added what the core had not drawn and would have got wrong: JSON-LD, the sitemap in two languages, the redirect of the old address, the number
108 counted from its own catalog. This is the second mind at its best.

**Letter 2, 14:31 UTC** (`task-tiho3-home-fix.txt`): the cause with the exact place, what to replace as a whole, the check without a browser with its
numbers, the look in values. Result 414bed4 at 14:39: every point done in one round, and the agent built its own guard `check:home`, which
fails on the broken version and passes on the new one. The same
comparison afterwards, on a computer in Russian: the first screen 0.03 %, the story, the library with its 108 cards and the recipe 0.00 %, the words the same; the
footer 2 %, because it is the template's own one, in the right font and column now.

## What the node has today

`npm run task -- <id> "<text>"` takes any text. The skill `supervise-element` describes cycles, limits, permissions and the deploy; it says nothing about
what a hand-over of finished work must hold. So the quality of the letter depends on the sender's mood and the length of its context.

## What to research

1. **A form for handing work over**, the same for core → element and element → element (i2i):
   the person's words, verbatim · what is frozen (files, how to copy them, do not read what you only copy) · what is yours to decide and why you know it
   better · the traps I know · what else this touches in your element · **ready when**: signs with numbers that you can check with your own means ·
   what I have checked and what only I can check.
   The command could refuse a hand-over without «ready when» and «traps»: the guard stands on the sender's side.
2. **An answer before the work.** The receiver first returns three lines: how I understood it, what I would do differently because I know my element, what is
   missing. One short exchange before the build uses the second mind where it is strongest. Today it gets its first word after the build.
3. **One check for both.** The sender's check travels with the work and the receiver can run it, or it is told plainly which part it cannot run. Behind the
   wall there is no browser (`for-mac-eyes-behind-the-wall-2026-12-12.md`), so «checked» meant two different things to the two of us.
4. **A journal of hand-overs**: each defect is marked «not said» or «said, not done». After ten lines the form itself is reviewed by the facts.

## How to prove it

- The same package and the same element, once with an ordinary letter and once with the form: count the defects found by the comparison
  (`data/workshop/design-home/compare.mjs`, section by section in a real browser), the repair rounds and the points of the limit.
- Negative: a hand-over without «ready when» is refused, and the refusal says which field is empty.
- The answer before the work is proven by one case where the receiver's objection changed the letter.
