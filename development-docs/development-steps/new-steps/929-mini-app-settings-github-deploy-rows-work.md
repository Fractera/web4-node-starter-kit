# 929 — the custom Mini App's dead rows: «Настройки», and «Строительство» → GitHub and «Развёртывание»

Roma, Telegram 4517 (2026-12-08 00:19 Canary), verbatim: «на вкладке настройки сейчас много кнопок которые не работают.. Также на вкладке
сайта, строительство есть вкладка GitHub есть вкладка развёртывания они не работают. Пожалуйста посмотри как это сделано на основном проекте
и реализуй это задача эти две кнопки должны работать правильно обязательно используй соответствующие стилю дизайна для оформления и логику
которые существуют на сайте».

Queued after 927/928 (both wait for one press: release v0.3.282 + core build). First: an audit of every row of «Настройки» and
«Строительство» in the custom template's `/tg` (which have no href, which lead to a page with no door), and how the core's panel does
GitHub (the element's repository, its token, «push») and deploy (Preview → Accept/Reject, `POST /api/node/deploy`). Then the say-back to
Roma hop by hop before code (law: «build his shape, not a stand-in»).
