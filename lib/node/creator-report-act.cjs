// THE PERSON'S PRESS ON A REPORT TO FRACTERA'S DEVELOPER — one act for the panel's window and the Pult's (node step 939-2). fractera.ai's
// report, 2026-12-09 (development-docs/reports/from-fractera-ai-report-window-in-pult-2026-12-09.md, Roma: «почему у нас на телефоне нельзя
// это отправить … я не хочу щас идти в компьютер»): the report could be sent only in the panel. Both windows now call this: «Отправить»
// posts this one report to Fractera's door (the press is the consent), «Не отправлять» moves it to `dropped/`; either closes the card.
// → { status, body } — the panel's door answers it as it is; the Pult reads the same body. No model, no key read.
const channel = require('./creator-channel.cjs')
const asks = require('./person-asks.cjs')

/** @param {string} root @param {string} name a file name of the queue @param {string} action «send» or «drop» @param {string | null} askId */
async function act(root, name, action, askId = null, { sendOne = channel.sendOne } = {}) {
  const close = () => { if (typeof askId === 'string' && askId) asks.done(root, askId) }
  const gone = () => { close(); return { status: 404, body: { ok: false, reason: 'no such waiting report', closed: true } } }
  if (action === 'drop') {
    if (!channel.dropOne(root, name)) return gone()
    close()
    return { status: 200, body: { ok: true, dropped: true } }
  }
  if (action === 'send') {
    const out = await sendOne(root, name)
    if (out.to === 'sent') { close(); return { status: 200, body: { ok: true, sent: true } } }
    if (out.to === 'refused') { close(); return { status: 409, body: { ok: false, reason: `Fractera refused the report (${out.status})`, closed: true } } }
    if (out.status === 404 && !channel.readOne(root, name)) return gone()
    return { status: 502, body: { ok: false, reason: `${out.status || 'no answer'}`, retry: true } }
  }
  return { status: 400, body: { ok: false, reason: 'action is send or drop' } }
}

module.exports = { act }
