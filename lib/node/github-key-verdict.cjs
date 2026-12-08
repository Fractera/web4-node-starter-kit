'use strict'
// THE GITHUB KEY'S VERDICT BEFORE IT IS WRITTEN (node step 938). fractera.ai's main agent (its letter, Roma 4867): the node's GitHub key
// expired with no warning and there was no secure form to type a new one from Telegram; Roma there: «почему ты мне не открываешь
// специальную форму для ввода ключа». The form (`npm run ask-person -- --secret github`) brings the typed token here first:
//   · its shape (token.cjs SHAPE: `ghp_…` classic or `github_pat_…` fine-grained);
//   · GitHub itself (`checkAccess`, 273): 401 → token-rejected, no answer → github-unreachable; a repository the key does not see is
//     not a refusal — the receipt says it cannot read it;
//   · 🔒 the NODE's shared key never may write to Fractera's own repository: such a key makes this node the owner's
//     (`lib/agent-kit/system-part.cjs` ownerKeys reads `data/node/github/.env`), and the core would open on a node that is not the
//     owner's. Refused before writing with the way: an element's own key (never read by the owner verdict) or a token without Fractera.
// Nothing is written here and the token is never logged or returned except to the caller that writes it.

const { checkAccess } = require('../../app/[lang]/(architectLayer)/architect/build/github/_github/server/github.cjs')
const { SHAPE } = require('../../app/[lang]/(architectLayer)/architect/build/github/_github/server/token.cjs')

const FRACTERA = { owner: 'Fractera', repo: 'web4-node-starter-kit' }

/**
 * @param {unknown} raw the typed token
 * @param {{ bound?: { owner?: string | null, repo?: string | null }, node?: boolean, check?: typeof checkAccess }} [o]
 *   bound — the repository the key will serve (the node's binding); node — the node's shared key (the Fractera guard applies)
 * @returns {Promise<{ ok: true, token: string, login: string | null, canWrite: boolean | null, repo: string | null, expires: string | null }
 *   | { ok: false, reason: string, login?: string | null }>}
 */
async function verdict(raw, { bound = {}, node = true, check = checkAccess } = {}) {
  const token = String(raw ?? '').trim()
  if (!token) return { ok: false, reason: 'empty' }
  if (!SHAPE.test(token)) return { ok: false, reason: 'bad-token-shape' }
  const a = await check(token, bound.owner || undefined, bound.repo || undefined)
  if (!a.ok && a.error !== 'repo-invisible') return { ok: false, reason: a.error || 'github-refused' }
  if (node) {
    const f = await check(token, FRACTERA.owner, FRACTERA.repo)
    if (f.ok && f.canWrite === true) return { ok: false, reason: 'fractera-writer', login: a.login ?? null }
  }
  return { ok: true, token, login: a.login ?? null, canWrite: a.canWrite ?? null, repo: a.repo ?? null, expires: a.expires ?? null }
}

module.exports = { verdict, FRACTERA }
