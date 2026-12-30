// THE SNAPSHOT OF AN ELEMENT'S PUBLIC PAGES — ONE COLLECTOR, TWO DESTINATIONS (node step 982; the collecting half of
// `scripts/static-copy.mjs`, steps 344, 385, 576, 969, moved here unchanged). Cloudflare Workers serves it when the home computer is off
// (`static-copy.mjs`); the server's nginx serves it when an element is off or the node rebuilds (`server-pages.mjs`). Roma, 2026-12-17,
// Telegram 1979: «если я создаю субдомен а потом его выключаю его главной странице должна возвращаться через nginx как простая статика».
// It asks the LIVING element on loopback — its own port or the installer's warm build — for every public page in every language, the
// pictures the server draws, the machine maps, the build's files and `public/`.
// 🔒 `overHttp` (the server): the bytes of the build's files and of `public/` come from the element's own answer, never from its disk.
// The disk gives names only. Behind the wall an element writes its folder as its own user: a link planted in `public/` would make the
// node read its own keys and publish them (skill `server-wall`). What the element answers to anyone is public already.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import elementTree from './element-tree.cjs'

const MAX_FILE = 25 * 1024 * 1024
const MAX_PAGES = 2000
const readJson = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')) } catch { return null } }

/**
 * The file name of a picture the element resizes (`/_next/image?url=…&w=…&q=…`): the raw value of `url`, one name without a slash; null —
 * not such an address or a name a disk would refuse. nginx takes the same value by the same pattern (lib/hosting/nginx.mjs, IMAGE_RE).
 */
export const IMAGE_QUERY = /^url=([A-Za-z0-9._%~+-]+)&w=([0-9]+)&q=[0-9]+/
export function imageName(query) {
  const m = String(query).match(IMAGE_QUERY)
  return m && m[1].length <= 200 ? `i-${m[1]}` : null
}

/** The resized pictures of a page: for every source one size — the widest up to 1200, else the narrowest (nginx gives it to any width). */
export function pickImages(htmls) {
  const best = new Map()
  for (const html of htmls) for (const m of html.matchAll(/\/_next\/image\?([^"'\s,)\\<>]+)/g)) {
    const query = m[1].replace(/&amp;/g, '&')
    const name = imageName(query)
    if (!name) continue
    const w = Number(query.match(IMAGE_QUERY)[2])
    const had = best.get(name)
    if (!had || (w <= 1200 ? had.w > 1200 || w > had.w : had.w > 1200 && w < had.w)) best.set(name, { w, path: `/_next/image?${query}` })
  }
  return best
}

async function inTurns(list, n, work) {
  const left = [...list]
  await Promise.all(Array.from({ length: Math.min(n, left.length) }, async () => { while (left.length) await work(left.shift()) }))
}

/**
 * @param {{ dir: string, stamp: any, port: number, hosts?: string[], say?: (m: string) => void, onFiles?: () => void, overHttp?: boolean,
 *   images?: boolean, waitMs?: number }} o
 * @returns {Promise<{ files: Map<string, Buffer>, redirects: Record<string, string>, images: Map<string, Buffer>, langs: string[], defaultLang: string }>}
 */
export async function collectPages({ dir, stamp, port, hosts = [], say = () => {}, onFiles = () => {}, overHttp = false, images: withImages = false, waitMs = 90_000 }) {
  // ── 1. Страницы: корень, главная и каждая страница публичной ветки на каждом языке сайта ───────────────────────────────────
  const envLocal = (() => { try { return readFileSync(join(dir, '.env.local'), 'utf8') } catch { return '' } })()
  const langs = (envLocal.match(/^NEXT_PUBLIC_SUPPORTED_LANGUAGES=(.*)$/m)?.[1] ?? 'en').split(',').map((s) => s.trim()).filter(Boolean)
  const defaultLang = (envLocal.match(/^NEXT_PUBLIC_DEFAULT_LOCALE=(.*)$/m)?.[1] ?? langs[0] ?? 'en').trim()
  const pagesDir = join(dir, 'app', '[lang]', '(publicLayer)', '_pages')
  const slugs = []
  ;(function walk(d, prefix) {
    if (!existsSync(d)) return
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (!e.isDirectory()) continue
      const p = join(d, e.name)
      if (existsSync(join(p, 'meta.json'))) slugs.push(prefix + e.name)
      walk(p, prefix + e.name + '/')
    }
  })(pagesDir, '')
  const origin = `http://127.0.0.1:${port}`
  // 2026-10-01: копия запускается сразу после «Принять»/«Развернуть», а элемент в этот момент ещё перезапускается. ✗ Замерено: 14:45:27
  // копия упала «no-pages» через 7 с после старта элемента, и aifa.dev сутки отдавал прежнюю копию. Ждём ответа ПО ФАКТУ, до 90 с.
  // По `/`, а не `/api/health`: у auth и data этой двери нет (385, замер), а `/` есть у всех (200 или перенаправление).
  for (const until = Date.now() + waitMs; Date.now() < until;) {
    const h = await fetch(origin + '/', { redirect: 'manual', signal: AbortSignal.timeout(5_000) }).catch(() => null)
    if (h && h.status < 500) break
    await new Promise((r) => setTimeout(r, Math.min(2_000, waitMs)))
  }
  // Страницы из карты сайта самого элемента (385): у root их 18, у auth/data карты нет — тогда остаются `/` и `/<язык>`. Хост в
  // `<loc>` отбрасывается: карта бывает собрана со старым адресом (замер: roman пишет throughsongs.com).
  const fromSitemap = await (async () => {
    const r = await fetch(origin + '/sitemap.xml', { signal: AbortSignal.timeout(30_000) }).catch(() => null)
    if (!r?.ok) return []
    return [...(await r.text()).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => { try { return new URL(m[1]).pathname.replace(/\/+$/, '') || '/' } catch { return null } }).filter(Boolean)
  })()
  // Манифест сборки — точный список того, что Next собрал статикой (у auth: `/en`, `/ru`, `/login`…). Берутся только страницы с языком
  // первым сегментом: это публичный слой. `/login`, `/register` — формы, без дома они не работают; честнее «хозяин не в сети».
  // 1038: у нативного нового дерева языка в адресе нет, а в чужом элементе путеводитель закрыт от поиска, и карта сайта называет одну
  // главную. Там берётся каждая страница сборки: у страницы есть `dataRoute`, у двери и файла (`/llms.txt`, `/copy/…`) его нет.
  const built = readJson(join(dir, stamp.dist, 'prerender-manifest.json'))?.routes ?? {}
  const own = elementTree.isOwnTree(dir)
  const fromManifest = Object.keys(built).filter((p) => (own ? Boolean(built[p]?.dataRoute) && !p.startsWith('/_') : /^\/[a-z]{2}(-[A-Za-z]{2,4})?(\/|$)/.test(p)))
  const pagePaths = [...new Set(['/', ...langs.flatMap((l) => [`/${l}`, ...slugs.map((s) => `/${l}/${s}`)]), ...fromSitemap, ...fromManifest])]

  const files = new Map() // путь в копии → Buffer
  const htmls = []
  const redirects = {} // путь → куда; Worker отдаёт их, только когда дом молчит (дом сам решает язык по заголовкам)
  // Языковые двойники страницы — из её же `<link rel="alternate" hreflang>`: у auth в окружении нет списка языков, а `/ru` есть (385).
  const alternates = (html) => [...html.matchAll(/<link[^>]*hreflang="[^"]+"[^>]*>/g)].map((m) => m[0].match(/href="([^"]+)"/)?.[1])
    .map((u) => { try { return new URL(u, 'http://x').pathname.replace(/\/+$/, '') || '/' } catch { return null } }).filter(Boolean)
  // Свои картинки страницы: `<img src>` и `og:image` — относительные или на одном из адресов этого элемента.
  const imagePaths = new Set()
  const pageImages = (html) => [...html.matchAll(/<img[^>]*\ssrc="([^"]+)"|<meta[^>]*property="og:image"[^>]*content="([^"]+)"/g)].map((m) => (m[1] ?? m[2]).replace(/&amp;/g, '&'))
    .map((u) => { try { const x = new URL(u, 'http://x'); return (x.host === 'x' || hosts.includes(x.host)) && !x.search ? decodeURIComponent(x.pathname) : null } catch { return null } }).filter(Boolean)
  for (let i = 0; i < pagePaths.length && pagePaths.length < MAX_PAGES; i++) {
    const p = pagePaths[i]
    const r = await fetch(origin + p, { redirect: 'manual', signal: AbortSignal.timeout(60_000) }).catch(() => null)
    const loc = r?.headers.get('location')
    if (r && r.status >= 300 && r.status < 400 && loc && (loc.startsWith('/') || loc.startsWith(origin))) { redirects[p] = loc.startsWith('/') ? loc : loc.slice(origin.length); continue }
    if (!r || r.status !== 200 || !(r.headers.get('content-type') ?? '').includes('text/html')) { say(`пропущена ${p}: ${r ? r.status : 'нет ответа'}`); continue }
    // Только статика: страница, которую сервер собирает на каждый запрос (private / no-store), из копии отдала бы чужое состояние.
    if (/private|no-store/i.test(r.headers.get('cache-control') ?? '')) { say(`пропущена ${p}: динамическая`); continue }
    const buf = Buffer.from(await r.arrayBuffer())
    files.set(p === '/' ? '/index.html' : `${p}.html`, buf)
    const html = buf.toString('utf8')
    if (withImages) htmls.push(html)
    for (const a of alternates(html)) if (!pagePaths.includes(a)) pagePaths.push(a)
    for (const u of pageImages(html)) imagePaths.add(u)
  }
  const images = new Map()
  if (files.size === 0) return { files, redirects, images, langs, defaultLang }
  // Картинки, которые рисует сервер (обложка `/<язык>/<страница>/snippet.png`, og:image), — не файлы `public/` и не `_next/static`:
  // без этого шага дом молчит — и у постов вместо картинки значок «нет изображения» (владелец 2026-10-17, «Да, в ядре»). Берутся только
  // свои пути без `?`: адрес с запросом файлом копии стать не может.
  for (const p of imagePaths) {
    if (files.has(p) || p.startsWith('/_next/static/') || existsSync(join(dir, 'public', p))) continue
    const r = await fetch(origin + p, { signal: AbortSignal.timeout(60_000) }).catch(() => null)
    if (!r || r.status !== 200 || !(r.headers.get('content-type') ?? '').startsWith('image/')) { say(`картинка пропущена ${p}: ${r ? r.status : 'нет ответа'}`); continue }
    files.set(p, Buffer.from(await r.arrayBuffer()))
  }
  for (const f of ['/robots.txt', '/sitemap.xml', '/manifest.webmanifest', '/llms.txt', ...(overHttp ? ['/llms-full.txt'] : [])]) {
    const r = await fetch(origin + f).catch(() => null)
    if (r?.status === 200) files.set(f, Buffer.from(await r.arrayBuffer()))
  }
  // 982: the pictures the element resizes — nginx cannot resize, so one good size of each is kept as the element answers it (WebP)
  if (withImages) await inTurns(pickImages(htmls), 2, async ([name, { path }]) => {
    const r = await fetch(origin + path, { headers: { accept: 'image/webp' }, signal: AbortSignal.timeout(60_000) }).catch(() => null)
    if (r?.status === 200 && (r.headers.get('content-type') ?? '').startsWith('image/webp')) images.set(name, Buffer.from(await r.arrayBuffer()))
    else say(`картинка пропущена ${path}: ${r ? `${r.status} ${r.headers.get('content-type') ?? ''}` : 'нет ответа'}`)
  })

  onFiles()
  // ── 2. Файлы сборки и public ───────────────────────────────────────────────────────────────────────────────────────────────
  const names = []
  function addTree(base, prefix) {
    if (!existsSync(base)) return
    ;(function walk(d) {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = join(d, e.name)
        if (e.isDirectory()) { walk(p); continue }
        const at = prefix + '/' + relative(base, p).split('\\').join('/')
        if (overHttp) { if (e.isFile()) names.push(at) }
        else if (statSync(p).size <= MAX_FILE) files.set(at, readFileSync(p))
      }
    })(base)
  }
  // 969-1 (Roma 1252, 2026-12-15: a phone's own copy of a page from before the deploy came naked — its CSS and JS were not in the new
  // copy): the files the RUNNING server serves — its standalone static, where the installer put the retired build's files under the new
  // build's (`resolveStart`) — so a page a phone or a tab still holds keeps its look through the copy too. No standalone copy yet — the
  // build's own folder, as before.
  const servedStatic = (() => {
    const server = Array.isArray(stamp.start?.args) ? stamp.start.args.find((a) => /server\.js$/.test(String(a))) : null
    const p = server && stamp.dist ? join(dirname(join(stamp.start.cwd || dir, server)), stamp.dist, 'static') : null
    return p && existsSync(p) ? p : join(dir, stamp.dist, 'static')
  })()
  addTree(servedStatic, '/_next/static')
  addTree(join(dir, 'public'), '')
  await inTurns(names, 8, async (at) => {
    if (files.has(at)) return
    const r = await fetch(origin + at.split('/').map(encodeURIComponent).join('/'), { redirect: 'manual', signal: AbortSignal.timeout(60_000) }).catch(() => null)
    if (!r || r.status !== 200 || Number(r.headers.get('content-length') ?? 0) > MAX_FILE) { await r?.body?.cancel().catch(() => {}); say(`файл пропущен ${at}: ${r ? r.status : 'нет ответа'}`); return }
    const buf = Buffer.from(await r.arrayBuffer())
    if (buf.length <= MAX_FILE) files.set(at, buf)
  })
  return { files, redirects, images, langs, defaultLang }
}
