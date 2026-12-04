# 913 — material the person sends (a video, a post, «10 useful skills») becomes OUR OWN skill, kept first in their skills (INTAKE, not planned)

**Roma 3738 (2026-12-04 22:45), verbatim:** «Мы же правильные друг друга понимаем что инструкция всегда должна обращаться к архиву
навыков и прежде всего читать свои. Есть ли у нас инструкции, или может быть есть такой навык например пользователь посмотрел видео
котором объясняется то как правильно сделать музыкальный клип на основе искусственного интеллекта и тому подобное либо просто что-то из
области 10 полезных навыков. Чтобы если пользователь прислал так материал его рассматривали и сохраняли в базе навыков ровно точно также
как если бог прямо сказал сохрани этот навык в моей базе? Кейс:
– привет только что видел видео как человек использует некоторые навыки и инструменты для того чтобы создавать видео. Я думаю нам это
может пригодится.
Буквально это обозначает собрать из этого материала навык сохранить в архиве навыков как свой навык? Что-то подобное у нас есть в
архитектуре»

**Roma 3740 (22:47), verbatim:** «Имею в виду что этот навык пригодится во всех четырёх разделах: твоя инструкция кастомный шаблон,
нативный шаблон, корень согласен? Фиксируй и продолжаем» → the skill is SHARED: one source in the core, written into the core, the
custom, the native and the root template (`lib/instructions/skills/own-service-props-skills/`, like `automate-a-case`).
**Roma 3741 (22:48), verbatim:** «Но то что-то зафиксировал требования создать навык это хорошо моё обращение было сконцентрировано на
том нужно ли нам как-то адаптировать инструкцию под этой задачей и мне кажется как-то нужно?» → done at once in 910-6 (a law applied
now, not queued): the element's instruction §7 «Your person's skills come first, and they grow from what they send» and the core's
§1 «Foreign expertise» — their own kept skills first; what they send with «может пригодится» is a keep; material waits for this step,
its link and gist kept in memory until then.

**Routed (use-development-steps §3, outcome C):** a file changes after it (a skill, a command) and it is not 910's capability (the
element's instruction) — a step of its own, queued; 910-6 is not interrupted.

**What exists (checked 22:50):** `adopt-suggested-skill` (core + every element) — a PACKAGED skill the person names or links: found,
judged the catalog's way, and on «смотри, интересный навык, может пригодится» kept «for later» in the node's own skills
(`npm run skills -- keep <owner/repo>@<skill>`), which `skills_find` shows FIRST («your skill», node step 640). A video is read «only by
its page and description»; the deep memory does not read links and video yet.

**What is missing:** material that is not a packaged skill — a video, a post, an article, «10 useful skills» — distilled into OUR OWN
skill (the method in the node's form, its sources named), kept in the person's own skills and found first; the agent takes «я думаю
нам это может пригодится» as that keep. To weigh in the plan: how the video's words are read (its page, a transcript by an official
API with the person's key — the shelves of `original-ideas`), `keep` for a skill written here (no repository), where it lives (the
node's own skills vs an element's), and the same road in every element (shared skill).
