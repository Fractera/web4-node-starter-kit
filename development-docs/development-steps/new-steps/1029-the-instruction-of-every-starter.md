# 1029 — The instruction of every starter: a site, a text for an agent, a README (Roma, 27 December 2026)

**State:** his words order the skill; draft 1 is written. No site, no repository, no change on GitHub: each waits for his own word.

## 1. His words, verbatim (27 December, 18:46 UTC)

«Теперь смотри нам нужно создать максимально качественную инструкцию которая останется где-то внутри этого проекта и она не должна уехать на каждый сервер. Как это сделать я не знаю но нам предстоит создать подобный проект для каждого из существующих стартеров а их уже около 20 и для каждого следующего которое будет создаваться в маркетплейсе поэтому работа не простая и не разовая задача подойти к планированию этой работы максимально эффективно смысл этой работы предоставить максимально подробную качественную инструкцию как для пользователя который захочет ознакомиться с тем как работает стартер, так и для агента к которому пользователь будет обращаться с просьбой прочитать его llms full и стать помощником на то как работает стартер включая требования агента предоставить ссылку на изображение потому что мы делаем изображение ссылками очень понятными, так и для поисковой оптимизации но это в последнюю очередь. Переключаю тебя на режим максимального размышления превращаю всю нашу проделанную работу по планированию инструкции в навык который будет нам создавать страницы для каждого стартера в GitHub. Помни про перелинковку помни про картинки и помни про то что кроме прочего ты создаёшь ещё и readme .md в репозитории GitHub а на него тоже есть стандарт который ты должен выкачать из таких страниц как: https://github.com/Fractera/fractera-projects, включая оформление верхней части, красивой иллюстрации, кнопка поставить звезду анимированная сектор about и ссылка на ту страницу которую ты создаёшь а также теги.

Давай пожалуйста продолжай размышлять обо всей этой структуре помни что все это делается для двух вещей для удобства пользователя получать консультацию о том как это работает и для поисковой оптимизации главной страницы Fractera»

## 2. What is decided

- The skill: `data/main-agent/skills/starter-site/SKILL.md`. `data/*` is outside git, so no release carries it. A folder in `.claude/skills` would ship, and the guard `check:skill-classes` refuses one without a class here.
- Its weakness: it stands on this computer alone, with no copy. Proposed to him: ONE closed repository for the sites of all starters, the skill inside it, one frame, a folder of data per starter, a subdomain each. It differs from his «репозиторий mail.fractera.ai», so it is asked.
- Outside authors: his rule 2032 stands (the author makes the face); «для каждого следующего … в маркетплейсе» is read as Fractera's own starters until he says otherwise.

## 3. Measured, 27 December, 18:55 (not again)

- fractera.ai: 19 starter pages; `llms-full.txt` 844,682 bytes for the whole site; `/en/starters/mail.md` is 404. `projects.fractera.ai` lives on a subdomain already, with an `llms.txt` of 1,334 bytes.
- `fractera-projects`: README 443 words, 13 topics, the link to projects.fractera.ai, `public/video/git-star.gif` 402,574 bytes. The older starters: README of about 4,400 words, 14 to 20 topics. No link and no topics: mail, browser, voice, maps-search.
- GitHub puts `nofollow` on the link of About and on links of a README.
- A social preview of its own: only `web4-node-starter-kit`.

## 4. Who already solved a part (`skills_find`; MIT unless said; ideas only, nothing installed)

`readme-optimization` (samber, ★8, 12.8 thousand installs: a stranger understands in seconds, every claim checked) · `create-readme` and `documentation-writer` (github, ★40,731) · `ai-seo` (coreyhaines31, ★58,097) · `docs-seo` (samber) · `information-architecture` (julianoczkowski, ★597, Apache-2.0).

## 5. Next

His answer on the one repository → «собирай» for the mail → the first site by the skill, the skill mended by what it teaches.
