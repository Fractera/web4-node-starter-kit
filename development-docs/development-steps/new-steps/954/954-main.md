# 954 — Design previews: a native showcase on fractera.ai, its recipe, the studio's «Превью»

Asked: Roma 674, 676 (the brief `954-fractera-brief.md`), 678 (the recipe travels to the showcase, he says «сделай следующий навык»),
682 (it is NATIVE — the law in CLAUDE.md §3), 684 («начинаю работу создавай план»).

Serves: none

## The contract
- Address: `design.fractera.ai/<slug>/` (renamed from designs. on 2026-12-12 14:42 UTC, Roma «design.fractera.ai, 100 % безусловно») — slug = the catalog skill (`pbakaus/impeccable@impeccable` → `impeccable`; a clash → `<owner>-<skill>`).
- `design.fractera.ai/index.json` — the one link «skill → page»: `{ previews: [{ id: "<catalog id>", slug, page, shots: { desktop,
  phone }, made, source, licence }] }`. A preview exists only if it is in this list.
- Every preview: Yulia's text, the nine sections in her order, the truth table applied, self-contained static HTML, noindex.

## Substeps
1. Staging on the Mac: `data/workshop/design-showcase` (git, no remote yet) — `public/<slug>/`, `public/index.json`, shared assets.
   The six from root's repository (`Fractera/web4-node-starter-kit-root`, `public/landings/`) move in under their skills; the style
   board (6) goes to `public/boards/five-styles/`. Model-free.
2. The recipe — the showcase's own skill `next-design-preview`: the brief, the truth table, the frame, the checks (1440, 393, 360, 820,
   console, overflow, contrast, reduced motion), the order (next untried catalog skill → page → two shots → index.json → deploy → link and
   pictures to the person), and the law: ONE preview per request.
3. Five previews on the Mac BY that recipe, one clean session each, after Roma's yes to the five skills (each 2–4 % of the week).
4. Birth on fractera.ai by its main agent (a forwarded text): `create --native`, name «Витрина дизайнов», designs.fractera.ai, its
   GitHub repository by its own button; then the staging goes into that repository (Roma's press, his gh key), its «Забрать», deploy.
5. The studio: the core reads index.json (`lib/main-agent/design-skills.mjs`, a `preview` field; silent when Fractera is down); the custom
   template's button «Превью» opens it in the Telegram WebView; template release + core release.
6. From then on: Roma tells the showcase's bot «сделай следующий навык» — one preview a request.
7. **The rules travel everywhere** (Roma 752, 2026-12-12: «хочу быть на 100% уверен что та последняя настройка … будет применяться всегда и
   потом уедет на сервер»). Today they live only in the staging's `brief.md` §3 + `skills/next-design-preview/SKILL.md` step 2 (local git,
   no remote; `data/` never rides a core update). Two roads: (a) substep 4 carries the staging into the showcase's repository on
   fractera.ai — every next preview there is built by the same files; (b) the custom template's `use-design` studio (an element's own
   design trial on any node) has NONE of them (checked 2026-12-12: no engine-runs, no 75/25, no loud, no living scene) — they go into
   it in the person's words (the person's text = WHAT, the skill = HOW; its engine for real, scripts after the person's yes; loud by
   default; a living scene beside the headline), a template release + rollout, after the huashu/bencium rebuilds confirm the rule.
