# 883 — the architect's pages take the site name from CONFIG like every other page

**Roma 2573 (2026-12-01 10:13 UTC), verbatim:** «Ещё проверь небольшой дефект . На странице архитектора в левом верхнем углу экрана есть
короткое название компании возможно там ещё есть логотип возможно есть ещё Favicon этой субдомена. Так вот я использовал элемент CONFIG
для того чтобы изменить название и обнаружил что корень, и другие страницы все получили в левом верхнем углу но название за
исключениемстраницы архитектора.»

Status: recorded, cause not found yet (routed by use-development-steps §3 as C: another capability than 881's buying road; 881 is not
interrupted). First look (10:15): the core's `APP-CONFIG/app-config.json` holds only `url`; the architect layout
(`app/[lang]/(architectLayer)/layout.tsx`) takes no name from CONFIG directly — find the top-left name, the logo and the favicon of the
architect shell and where each reads from; check whether the core listens to CONFIG's change signal (§3: «Changes in CONFIG reach the
elements by a signal, without a rebuild») or bakes the name at its build. Proof: change the name in CONFIG → the architect page shows it
without a rebuild (eyes), and the negative — before the fix it does not.
