# 897 — pictures in an agent's window: look once, look small, never carry a long window (INTAKE + PLAN, waits for Roma's «да»)

**Roma 3001 (2026-12-02 21:59, Telegram, verbatim):** «когда ты мне присылаешь в чат картинки а потом мы продолжаем разговор ты все историю
этого окна вместе с этими картинками вновь и вновь отправляешь в модель искусственного интеллекта? Второй вопрос заключается в том что если
ты действительно картинки каждый раз повторно нагоняешьто они же гораздо больше чем текст расходует токены?»
**Roma 3003 (22:01, verbatim):** «Создай сейчас шаг в котором ты составишь себя выполнить то задание с картинками которую ты описал.»

## The facts (my answer 3002, primary source https://platform.claude.com/docs/en/build-with-claude/vision)
- Every turn resends the whole window; an image an agent OPENED (Read, a Chrome screenshot, eyes) stays in it and is resent each turn.
  A file sent to the person (reply `files`) is only a path in the window.
- Cost = ⌈w/28⌉ × ⌈h/28⌉ tokens; Opus 5.5 is the high-resolution tier (long edge 2,576 px, ≤ 4,784 tokens). My bench shot 780×1688
  (DPR 2) ≈ 1,708 tokens; at half size ≈ 435.
- The real burn (Roma 2982): a 560k window + a cold cache after hours of silence — the whole window re-read at full price.

## Where the rule must live (memory clone-first: a lesson ships to every server, not into my private memory)
The core's skills and the element template's skills — every agent of every node looks at pictures.

## Substeps
- **897-1 measure** — the real sizes and token costs of what agents open today: `npm run eyes` shots (DPR 1, viewport), the Chrome
  extension's screenshots (scale 1 by default), Playwright benches at DPR 2, photos the person sends (Telegram up to 1280 px). A table, no
  code. Proof: the numbers from the files themselves.
- **897-2 eyes looks small by default** — `npm run eyes` writes the person's full shot AND a half-size copy for the agent (long edge ≤ 800 px),
  printing the copy's path as the one to open; `--full-look` keeps today's size when a detail needs it. Proof: a test on the sizes and a
  negative control (`--full-look` gives the big one).
- **897-3 the rule in the skills** — `use-browser`, `help-in-browser` (Chrome: `scale: 0.5` for looking, zoom only into a region),
  `review-page`, `use-testing`: «open a picture once, small; a picture for the person goes as a file and is not opened again; a photo of the
  person — downscale before reading (sips -Z 800)». One short block, the same words in each.
- **897-4 the long window** — `use-development-steps`: at a step boundary with the window past ~40 %, or before an expected silence of more
  than an hour, write the letter and reset (`npm run session -- clear --continue`) instead of carrying the window into a cold cache.
- **897-5 the elements** — the same lines into the element template's skills (release-template, a patch release), per memory cheap-law-edits:
  template guards first, one release.

**Done =** two planes: the eyes test with its negative control + a real session where a looked-at picture costs ≤ ~500 tokens (counted from
its file size), and the skills' text in a release the servers take.
