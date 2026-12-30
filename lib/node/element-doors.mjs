// THE DOORS OF THE CORE AN ELEMENT REACHES BY ITS OWN KEY (node step 818-7a, the red team's H6). Crypto-free on purpose: the gate
// (`proxy/common.ts`) reads it before any route runs, and the gate does not judge a key — the door does (`lib/node/caller.ts`): it names
// the caller by the key it presents and lets an element only its own affairs. The gate only lets a keyed request from THIS machine reach
// these doors: a walled element on a dedicated server has no session and is never the owner at the machine (811-5g), and without this
// list its `tell-core`, `need` and «done» stopped at the gate (817 F2) — the reason every element was given the node's key before.
// 🔒 A door joins this list only when it names its caller with `callerOf`; the guard `scripts/node-key-split.test.mjs` holds both ways.
import { EDGE_HEADER } from '../hosting/edge.mjs'

// `server.js` stamps a connection an element's own Linux user opened (`lib/hosting/peer-uid.cjs`, 811-5g); removed from every request
// first, so no client sends it in.
export const PEER_HEADER = 'x-fractera-peer'

/** Every path an element's own key may reach (a door's sub-paths too). */
export const ELEMENT_DOORS = [
  '/api/agents/wake',
  // 968-C1 (Roma 1121): an element hands its matter to that matter's own executor — its own runs only (the door refuses another id)
  '/api/agents/matter',
  // 983-4: an element's builder — its own builds only: an order, more words, stop, the node's check and landing of its copy
  '/api/agents/build',
  // 1011-3: one thought for the engine of an element's matters — its own matters, its own account; found shut before release A (a branch's
  // clone hid the call from the guard of 847: it reads the workshop's main)
  '/api/agents/decide',
  '/api/agents/session',
  '/api/agents/done',
  '/api/agents/permission',
  '/api/node/needs',
  '/api/node/notice',
  '/api/node/person-asks',
  '/api/node/browser',
  '/api/node/eyes',
  // 976 (Roma, Telegram 1538, 1551): an element's own page printed as an A4 PDF by the node's browser — its own pages only
  '/api/node/print',
  '/api/node/first-task',
  '/api/node/review-inbox',
  '/api/node/a2a',
  '/api/node/a2a-log',
  '/api/node/elements',
  '/api/node/site-rules',
  '/api/node/helpful-links',
  '/api/node/pair-key',
  // 1012-1: the public key of the owner's signed entry (the Pult → a page with the person's own switch)
  '/api/node/press-key',
  // 1012-2: one press of the owner from the Personal HQ's Mini App, signed for «Браузер» — the HQ's key alone
  '/api/node/press',
  // 847 (the aifa.dev server's agent, 2026-11-23): the element's Mini App asks its own agent card and switches its own model with its key
  '/api/node/my-agent',
  // 858: an element deploys or rolls back itself on its person's word (POST only; the door lets a key act for its own id alone)
  '/api/node/deploy',
  // 861-3 (fractera.ai 2026-11-27, need-20261127-3d1637): an element reads ITS OWN quiz PDF before it says «ready» (the door: its id only)
  '/api/node/product-quiz/pdf',
  // 861-6 (lidt5 via Roma 2026-11-27): an element sends ITS OWN folder to its GitHub repository after a Telegram task (`npm run github:self`)
  '/api/node/github-push',
  // 950-1 (Roma 2026-12-11, the plan's «Да»): an element's design studio — its sets of up to five skills, the library, its prototypes
  '/api/node/my-design',
  // 951-4 (Roma 2026-12-11, Telegram 623): «Домен» of an element's Mini App — its readable name and a domain of the node's list
  '/api/node/my-domain',
  // 951-4, found on the way: «Ключи» (927) and «GitHub», «Развёртывание» (929) ask with the element's key too and stood in no list — on a
  // server the gate wanted a session; the guard read only `${core}/api/…`, the template's branch doors write `${url}/api/…`
  '/api/node/my-keys',
  '/api/node/my-build',
  // 1038-7 (Roma 6179): what an element's own requests cost at every native of the node
  '/api/node/spent',
  // 862-12 (Roma 2026-11-27, Telegram 1670): an element's drawer «Личный кабинет» asks the shared entries (the marketplace's three pages)
  '/api/node/account-links',
  // 878-3: the creator's native element «Обращения узлов» pulls the mailbox through the core (the node key only; 404 on every other node)
  '/api/node/creator-inbox',
  // 1007: a status line saw a login's limit become fresh — the node key only (behind the wall the relay runs that line on the core's side)
  '/api/node/limit-renewed',
  '/api/skills/catalog',
  '/api/skills/suggested',
  '/api/shell-kit',
  // 837-0c: the voice field of an element's own terminal (836) dictates through its server with ITS key, for itself only (`?item=<id>`)
  '/api/transcribe',
]

/** 837-0c: an element's four agent-kit doors in the core — what its agent pages inside the element (836) call on loopback with its OWN
 *  key; each route names the caller by the key and lets it only its own id (kit-access.ts). The element asks `<lang>/architect/<id>/…`,
 *  and next.config's redirect (`/:lang/architect/:path*` → `/:lang/:path*`, run BEFORE the proxy) brings it here as `<lang>/<id>/agent-api/<door>`
 *  — ✗ measured on the server 2026-11-22 15:0x (307, location /en/xeket/agent-api/claude-auth): the first rule knew only the first form. */
export const KIT_DOOR = /^\/[a-z]{2}\/(?:architect\/)?[a-z0-9][a-z0-9-]{0,62}\/agent-api\/(ticket|session|channel|claude-auth)$/
export const isKitDoor = (pathname) => KIT_DOOR.test(pathname)

/** Is this path a door an element's key may reach? Exact, or a sub-path after «/». */
export const isElementDoor = (pathname) => ELEMENT_DOORS.some((p) => pathname === p || pathname.startsWith(p + '/'))

/** A request that came through Cloudflare or the dedicated server's edge — from the internet. No key of the node is honoured from there. */
export const fromInternet = (headers) =>
  Boolean(headers.get('cf-connecting-ip') || headers.get('cf-ray') || headers.get(EDGE_HEADER))
