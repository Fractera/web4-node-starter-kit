// TELEGRAM, AS THE PERSON SEES THE CHAT (node step 1032, part 4; `scripts/node-update.test.mjs`, case S). Loaded into every process of an update by
// `NODE_OPTIONS=--import`, it answers api.telegram.org in Telegram's place — every other address goes its own way — and keeps the chat in the
// file `TG_STUB_CHAT`: one line for each call in the order they came, whoever made it, with the number of messages alive after it. What
// Telegram refuses is refused here too: an edit with the same text, an edit or a removal of a message that is gone.
import { appendFileSync, readFileSync } from 'node:fs'

const FILE = process.env.TG_STUB_CHAT
if (FILE) {
  const real = globalThis.fetch
  const chat = () => {
    const alive = new Map()
    let lines = []
    try { lines = readFileSync(FILE, 'utf8').split('\n').filter(Boolean) } catch { /* the first call */ }
    for (const l of lines) {
      const c = JSON.parse(l)
      if (c.ok && /^(sendMessage|editMessageText)$/.test(c.method)) alive.set(c.id, c.text)
      if (c.ok && c.method === 'deleteMessage') alive.delete(c.id)
    }
    return alive
  }
  const act = (method, b) => {
    const alive = chat()
    // 639: остаётся — Telegram's stand-in for the model node, nothing is sent
    const id = method === 'sendMessage' ? Date.now() * 1000 + (process.pid % 1000) : b.message_id // two processes never get the same one
    const ok = method === 'editMessageText' ? alive.has(id) && alive.get(id) !== b.text : method === 'deleteMessage' ? alive.has(id) : true
    if (ok && method === 'deleteMessage') alive.delete(id)
    else if (ok && /^(sendMessage|editMessageText)$/.test(method)) alive.set(id, b.text)
    appendFileSync(FILE, JSON.stringify({ at: new Date().toISOString(), pid: process.pid, method, ...(id ? { id } : {}), ok, ...(b.text ? { text: b.text } : {}), ...(b.disable_notification ? { quiet: true } : {}), alive: alive.size }) + '\n')
    return { ok, result: method === 'deleteMessage' || !id ? true : { message_id: id } }
  }
  globalThis.fetch = async (url, init) => {
    const to = new URL(String(url?.url ?? url))
    if (to.hostname !== 'api.telegram.org') return real(url, init)
    const said = act(to.pathname.split('/').pop(), JSON.parse(init?.body ?? '{}'))
    return new Response(JSON.stringify(said.ok ? said : { ok: false, error_code: 400, description: 'Bad Request' }), { status: said.ok ? 200 : 400, headers: { 'Content-Type': 'application/json' } })
  }
}
