// THE ORDER AN ELEMENT'S DESIGN PASS GETS FOR ONE PROTOTYPE (node steps 711, 950-8) — pure words, so a test reads them without the core.
// The site's prototype is CODE: its folder under `prototypes/`, a commit, later a pin. A project file's prototype is DATA (Roma, Telegram
// 530: «дизайны собственной страницы и дизайны проектов»): a work folder outside git and an artifact of that file —
// `npm run prototype -- new … --file` of the custom template v0.3.288; its `done` tells the core «made» itself.

/** @typedef {{ url: string, caption?: string | null }} Ref */

/** @param {Ref[]} refs */
const refWords = (refs) => (refs.length ? refs.map((r) => `${r.url}${r.caption ? ` — ${r.caption}` : ''}`).join('; ') : 'none')

/** The site's prototype: a page of the element's own face, written as code.
 *  @param {{ id: string, mark: string, name: string, from: string, install?: string, refs?: Ref[] }} o */
export function sitePrototypeText({ id, mark, name, from, install = '', refs = [] }) {
  const refArgs = refs.map((r) => `--ref "${r.url}"${r.caption ? ` --ref-caption "${String(r.caption).replace(/"/g, "'")}"` : ''}`).join(' ')
  return `Build process, design: generate the design prototype ${id} (node step 711; the person pressed «Generate a test page» in the design of this element).
${install}Skill: ${name} (${mark}). Source page: ${from}. References: ${refWords(refs)}.
Do, in order (.claude/modes/build-design.md, «A design prototype — the order»): npm run prototype -- new ${id} --skill "${mark}" --from ${from} ${refArgs}
then tokens.json first, DESIGN.md, the page; npm run prototype -- done ${id}; the two screenshots into its shots/; commit. Then answer the core: npm run reply-core "prototype ${id} is ready".`
}

/** A project file's prototype: data in the element's own space, never a file of its repository.
 *  @param {{ id: string, mark: string, name: string, file: string, install?: string, refs?: Ref[] }} o */
export function filePrototypeText({ id, mark, name, file, install = '', refs = [] }) {
  return `Build process, design: generate the design prototype ${id} for the project file ${file} (node step 950-8; the person pressed «Собрать следующий» in this element's design studio). A project's design is DATA — a work folder outside git and an artifact of that file: no code, no commit, no build.
${install}Skill: ${name} (${mark}). References: ${refWords(refs)}.
Do, in order: npm run prototype -- new ${id} --skill "${mark}" --file ${file} (it prints the order); tokens.json first, DESIGN.md, prototype.html, the two pictures; npm run prototype -- done ${id} — it stores the artifact of the file and tells the core. Then answer the core: npm run reply-core "prototype ${id} is ready".`
}
