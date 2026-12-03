# 905 — a version is proven as the server gets it: the instruction travels whole, every pin is checked on a clean clone (INTAKE)

**Source:** 1.3.18 failed on both servers (aifa.dev and fractera.ai reports, Roma 3371–3379, 2026-12-03 ~21:10 UTC). Roma 3392
(verbatim): «Нет я не хочу ничего убирать если это не мешает то пусть останется. Я бы хотел с тобой сейчас подумать и даже повыше
рассуждение на максимальный уровень а потом раскрой проблему но может это и не проблема». My answer 3393 (proposed, waits his word).

## The rule we do not have
«A version is a set of files proven in the form the server receives it.» Broken in three places on 2026-12-03:
1. **The instruction and its skills travel apart.** The generator writes CLAUDE.md; the skills it names are listed by hand in `--also`.
   One forgotten → an element broken (secret-form, proactivity, use-marketplace). Fix: the generator emits a manifest — CLAUDE.md, the
   seal and every skill file the variant names; `template rollout` and `instruction:element element` take the manifest, never a hand list.
2. **Proven on a dirty tree, received as a clean clone.** Element folders here hold files of earlier runs, so the guards were green here
   and red on a server. Fix: before any release, every pinned tag (native elements, templates, root) is cloned clean into a temp folder and
   its prebuild guards run there (`npm run pins:verify`, model-free); the release scripts call it before the first push. 904-7's loose-file
   stop is the first half.
3. **A release is a chain I watched in glimpses.** Fixed in practice on 2026-12-03 (each card watched to the last line); to keep it: the
   release card's run itself wakes me on its end (person-run → the main agent), not only my watcher.

Roma's decision on the native variant: keep `proactivity` and `secret-form` (3392: «если это не мешает то пусть останется»).
