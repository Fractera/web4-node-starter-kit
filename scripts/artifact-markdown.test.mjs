// Samples of the Markdown artifact's pure rules (node step 912-7; tool `artifact-markdown`): which addresses a link or a picture may keep,
// where a picture is loaded from, how a `media:` reference is read. The tool's TypeScript is transpiled by the project's `typescript` into
// a temporary folder and imported (the same way as scripts/thread-timeline.test.mjs). Exit code 1 on any miss.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import ts from "typescript"

const dir = mkdtempSync(join(tmpdir(), "artifact-markdown-"))
const src = readFileSync(new URL("../_tools/artifact-markdown/types/artifact-markdown.ts", import.meta.url), "utf8")
const file = join(dir, "artifact-markdown.mjs")
writeFileSync(file, ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText)
const { keepUrl, mediaIdOf, pictureSrc, MEDIA } = await import(pathToFileURL(file).href) // a bare path is refused on Windows
rmSync(dir, { recursive: true, force: true })

let failed = 0
const check = (name, ok, got) => { if (ok) console.log(`ok - ${name}`); else { failed++; console.log(`not ok - ${name}\n  got: ${JSON.stringify(got)}`) } }
const ID = "4ffd39ec-ec01-463e-8194-22d086a67ad0"
const door = (id) => `/ru/tg/api/artifact?media=${id}`

check("a media: reference is read", mediaIdOf(`${MEDIA}${ID}`) === ID, mediaIdOf(`${MEDIA}${ID}`))
check("a media: reference with a path inside is not an id", mediaIdOf("media:../../etc/passwd") === null, mediaIdOf("media:../../etc/passwd"))
check("a bare id is not a media: reference", mediaIdOf(ID) === null, mediaIdOf(ID))
check("keepUrl keeps media:, https, mail, phone, own paths and anchors",
  [`media:${ID}`, "https://example.com/a?b=1", "mailto:a@b.c", "tel:+34600000000", "/ru/tg/projects", "#part"].every((u) => keepUrl(u) === u),
  [`media:${ID}`, "https://example.com/a?b=1", "mailto:a@b.c", "tel:+34600000000", "/ru/tg/projects", "#part"].map(keepUrl))
// the negative control: what must open nothing
const bad = ["javascript:alert(1)", "JAVASCRIPT:alert(1)", " javascript:alert(1)", "data:text/html;base64,PHNjcmlwdD4=", "file:///etc/passwd", "//evil.example/x", "vbscript:x"]
check("keepUrl empties javascript:, data:, file:, protocol-relative and vbscript:", bad.every((u) => keepUrl(u) === ""), bad.map(keepUrl))
check("a media: picture is drawn from the element's door", pictureSrc(`media:${ID}`, door) === door(ID), pictureSrc(`media:${ID}`, door))
check("a media: picture without a door shows its words", pictureSrc(`media:${ID}`) === null, pictureSrc(`media:${ID}`))
check("an own path is drawn as it is", pictureSrc("/images/a.png", door) === "/images/a.png", pictureSrc("/images/a.png", door))
check("a picture of another site is never loaded", [
  "https://tracker.example/pixel.png", "http://x.example/a.jpg", "//cdn.example/a.png", "data:image/png;base64,AAAA",
].every((u) => pictureSrc(u, door) === null), ["https://tracker.example/pixel.png"].map((u) => pictureSrc(u, door)))

console.log(failed ? `\n${failed} sample(s) failed` : "\nall samples of the Markdown artifact pass")
process.exit(failed ? 1 : 0)
