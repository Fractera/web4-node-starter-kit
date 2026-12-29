// THE NODE'S PRINTER (core step 976). Roma, 2026-12-15, Telegram 1538: «напротив хлебных крошек справа должна быть надпись скачать
// PDF, PDF должен возвращать PDF страницу с дизайном»; 1551: «кнопку скачать PDF формате A4 то есть по сути копия широкой версии».
// One page of an element's own server → a PDF: sheets of A4, on each the page's WIDE version (1280 px of its layout across the sheet)
// with its design as the screen shows it — its colours, backgrounds and fonts, never a grey print sheet. The browser is the one the
// node's eyes use (scripts/eyes.mjs: Playwright's own Chromium, then Chrome, then Edge) and lives for one print; the door
// `app/api/node/print` runs one print at a time and is the only caller.
//   node scripts/print.mjs <url> --out <file.pdf> [--width 1280] [--locale ru-RU]
// What a sheet cannot hold leaves it: a fixed layer (a cookie strip, a floating button) is hidden, a sticky head stands where it is. What
// is not the page leaves it too: the node prints from this machine, where an element greets its owner — the shell's strip for the owner
// (`data-quick-nav`), the start hint (`data-awaiting-start`) — and the page's own presses marked `data-print="hide"` («Скопировать»,
// «Скачать PDF»): a sheet has nothing to press.
// 🖨 THE SHEET SAVES INK (Roma, 2026-12-17, Telegram 2054, a dark sheet of «Чек-лист: замена главного крана»: «PDF уйдёт на печать …
// ни при каких обстоятельствах background не должен быть тёмного цвета всегда только белого. А вот картинки стоит сохранить»): the page is
// opened in its LIGHT theme (the element's theme cookie, `colorScheme: light`, its `.dark` kept off), then every coloured or gradient
// background leaves the sheet — white paper only, its shadows too — and text that was light becomes dark ink. Pictures stay: <img>,
// <svg>, <video>, <canvas> and a background that is a picture (`url(…)`); whoever does not want them cuts them by voice. A page's own
// drawn cover, marked `data-print="icon"`, is a small picture of 160 px in one row with the title alone; the description goes under the
// row at full width; crumbs and badges leave the sheet (Telegram 2060, 2063, 2068).
// Neither the site's header nor its footer is printed (Telegram 2055: «PDF не должен содержать шапки подвала»).
// Lines start with ===PRINT_…=== for the door.
import { statSync } from 'node:fs'

const args = process.argv.slice(2)
const flag = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 && args[i + 1] ? args[i + 1] : fallback }
const url = args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.match(/^--(out|width|locale)$/))
const out = flag('out', null)
const WIDTH = Number(flag('width', '1280'))
const LOCALE = flag('locale', 'en-US')
/** The width of an A4 sheet in CSS pixels (210 mm at 96 px to the inch): the page's layout is scaled to it. */
const A4_PX = 210 / 25.4 * 96
const fail = (msg) => { console.log(`===PRINT_FAILED=== ${msg}`); process.exit(1) }
if (!url || !/^https?:\/\//.test(url) || !out) fail('node scripts/print.mjs <http(s) address> --out <file.pdf> [--width 1280]')
if (!Number.isInteger(WIDTH) || WIDTH < 800 || WIDTH > 1920) fail('--width is 800…1920')

let chromium
try { ({ chromium } = await import('playwright')) } catch { fail('no playwright package — npm install in the core folder') }

async function launch() {
  const tried = []
  for (const opts of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) {
    try { return await chromium.launch({ headless: true, ...opts }) } catch (e) { tried.push(`${opts.channel ?? 'playwright-chromium'}: ${String(e?.message ?? e).split('\n')[0].slice(0, 100)}`) }
  }
  fail(`no browser without a window on the node’s machine (${tried.join(' · ')})`)
}

/** In the page: white paper, dark ink, pictures kept (the law above). Runs once the page has loaded and walked. */
function paperOnly() {
  const lum = (c) => { const m = /rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/.exec(c); if (!m) return null; const [r, g, b] = [m[1], m[2], m[3]].map((x) => Number(x) / 255); return { l: 0.2126 * r + 0.7152 * g + 0.0722 * b, a: m[4] === undefined ? 1 : Number(m[4]) } }
  const PICTURE = new Set(['IMG', 'SVG', 'PICTURE', 'VIDEO', 'CANVAS'])
  const sheet = document.createElement('style')
  // a page's own drawn cover is a small mark on paper (`data-print="icon"`, Telegram 2060); pictures of the text keep their size
  sheet.textContent = 'html,body{background:#ffffff !important;color-scheme:light !important}*,*::before,*::after{box-shadow:none !important;text-shadow:none !important}*::before,*::after{background-color:transparent !important}' +
    '[data-print="icon"],[data-block="artifact-cover"]{width:160px !important;max-width:160px !important;height:auto !important;margin:12px 0 !important;border-radius:12px !important}[data-print="icon"] img,[data-block="artifact-cover"] img{width:100% !important;height:auto !important}'
  document.head.appendChild(sheet)
  // the head of the sheet (Telegram 2063, 2068: «картинка должна быть в одном контейнере только с заголовком, описание внизу во всю
  // ширину»; «хлебные крошки здесь тоже не нужны, badge тоже»): one row — the page's own drawn cover left, its title right; what stood
  // above the title in its own part of the page (the crumbs, a badge) leaves the sheet; the description and the rest follow under the row, full width
  const cover = document.querySelector('[data-print="icon"], [data-block="artifact-cover"]')
  const title = document.querySelector('main h1') ?? document.querySelector('h1')
  if (title) {
    let head = title
    while (head.parentElement && head.parentElement !== document.body && !(cover && head.parentElement.contains(cover))) head = head.parentElement
    for (let n = title; n && n !== head.parentElement; n = n.parentElement) {
      for (let x = n.previousElementSibling; x; x = x.previousElementSibling) if (!(cover && x.contains(cover))) x.style.setProperty('display', 'none', 'important')
    }
    // ✗ 2026-12-17 on kub97: a head that holds its picture beside the title kept the crumbs — they leave the sheet wherever they stand
    for (const e of document.querySelectorAll('nav[aria-label*="readcrumb" i], [data-slot="breadcrumb"], [data-slot="badge"], [data-block="page-header-top"]')) {
      e.style.setProperty('display', 'none', 'important')
    }
    // a head that already holds its picture beside the title (the template's `page-header-lead`) keeps its own row
    if (cover && !cover.contains(title) && !title.parentElement.contains(cover)) {
      const row = document.createElement('div')
      row.setAttribute('style', 'display:flex;gap:28px;align-items:center;margin:0 0 20px 0')
      title.parentElement.insertBefore(row, title)
      row.append(cover, title)
      title.style.setProperty('flex', '1'); title.style.setProperty('min-width', '0'); title.style.setProperty('margin', '0', 'important')
      cover.style.setProperty('flex', '0 0 160px')
      for (let n = row.parentElement; n && n !== document.body; n = n.parentElement) n.style.setProperty('max-width', 'none', 'important')
    } else if (cover && !cover.contains(title)) {
      // ✗ 2026-12-17 on kub97 v0.3.310: in a head of its own row the cover shrank to 160 px but its column kept the screen's width — a
      // wide gap before the title; the column that holds the cover in that row shrinks with it
      let col = cover
      while (col.parentElement && !col.parentElement.contains(title)) col = col.parentElement
      for (const [k, v] of [['flex', '0 0 160px'], ['width', '160px'], ['max-width', '160px'], ['min-width', '0']]) col.style.setProperty(k, v, 'important')
    }
    for (const e of head.querySelectorAll('*')) e.style.setProperty('max-width', 'none', 'important')
  }
  for (const e of document.querySelectorAll('body, body *')) {
    if (PICTURE.has(e.tagName.toUpperCase()) || e.closest('svg')) continue
    const cs = getComputedStyle(e)
    const bg = lum(cs.backgroundColor)
    if (bg && bg.a > 0 && bg.l < 0.97) e.style.setProperty('background-color', 'transparent', 'important')
    if (cs.backgroundImage !== 'none' && !cs.backgroundImage.includes('url(')) e.style.setProperty('background-image', 'none', 'important')
    if (cs.backdropFilter && cs.backdropFilter !== 'none') e.style.setProperty('backdrop-filter', 'none', 'important')
    const ink = lum(cs.color)
    if (ink && ink.l > 0.55) e.style.setProperty('color', '#1c1c1e', 'important')
    if (cs.webkitTextFillColor && lum(cs.webkitTextFillColor)?.a === 0) e.style.setProperty('-webkit-text-fill-color', '#1c1c1e', 'important')
  }
}

const browser = await launch()
try {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: 1000 }, locale: LOCALE, colorScheme: 'light' })
  // the element's own theme choice is a cookie read before the first paint (its shell-init); light it is, and `.dark` stays off
  await context.addCookies([{ name: 'fractera-theme', value: 'light', url }]).catch(() => {})
  await context.addInitScript(() => {
    const keep = () => { const r = document.documentElement; if (r && r.classList.contains('dark')) r.classList.remove('dark') }
    keep()
    new MutationObserver(keep).observe(document, { attributes: true, attributeFilter: ['class'], subtree: true })
  })
  const page = await context.newPage()
  const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 })
  if (!res || !res.ok()) fail(`the page answered ${res?.status() ?? 'nothing'}`)
  await page.emulateMedia({ media: 'screen' })
  // a lazy picture loads only when it is near: walk the page once, then back to the top
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)) }
    window.scrollTo(0, 0)
    await document.fonts?.ready
  })
  await page.waitForLoadState('networkidle').catch(() => {})
  await page.evaluate(() => {
    for (const e of document.querySelectorAll('body *')) {
      const p = getComputedStyle(e).position
      if (p === 'fixed') e.style.setProperty('display', 'none', 'important')
      else if (p === 'sticky') e.style.setProperty('position', 'static', 'important')
    }
    for (const e of document.querySelectorAll('[data-print="hide"], [data-quick-nav], [data-awaiting-start]')) {
      e.style.setProperty('display', 'none', 'important')
      // ✗ 2026-12-17 on kub97: «… · 1 мин чтения ·» — the dot before a press that left the sheet leaves with it
      const dot = e.previousSibling?.nodeType === 3 && !e.previousSibling.textContent.trim() ? e.previousSibling.previousSibling : e.previousSibling
      if (dot?.nodeType === 3 && /^\s*[·•|]\s*$/.test(dot.textContent)) dot.textContent = ''
      else if (dot?.nodeType === 1 && /^\s*[·•|]\s*$/.test(dot.textContent) && !dot.querySelector('*:not(span)')) dot.style.setProperty('display', 'none', 'important')
    }
    // the site's header and footer are not the page (Roma, 2026-12-17, Telegram 2055: «PDF не должен содержать шапки подвала»): the
    // template marks them `data-site-chrome`; a site header or footer outside the page's own main or article goes too
    for (const e of document.querySelectorAll('[data-site-chrome], header, footer, [role="banner"], [role="contentinfo"]')) {
      if (e.matches('[data-site-chrome]') || !e.closest('main, article')) e.style.setProperty('display', 'none', 'important')
    }
  })
  await page.evaluate(paperOnly)
  await page.pdf({ path: out, format: 'A4', printBackground: true, scale: Math.round((A4_PX / WIDTH) * 1000) / 1000, margin: { top: '0', right: '0', bottom: '0', left: '0' } })
  console.log(`===PRINT_OK=== ${statSync(out).size} bytes · A4 · ${WIDTH} px wide`)
} catch (e) {
  fail(String(e?.message ?? e).split('\n')[0].slice(0, 200))
} finally {
  await browser.close().catch(() => {})
}
