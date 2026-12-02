// THE NODE'S OWN CHECKS OF A PERSON'S ACT (node step 893-3). Roma, 2026-12-02, Telegram 2860: a card closes only by a success, never by a
// press. Where the node can see the success itself, the card names a check and closes by it alone:
//   tag:<custom|native>:<vX.Y.Z> — the template's release tag is on GitHub (a public repository: no key, `git ls-remote`).
// (`claude:<id>` — 833-6 — and a marketplace order — 881-3 — are checked where they live, in `person-secret-save.ts`.) No model.
const { execFileSync } = require('node:child_process')

const REPOS = { custom: 'https://github.com/Fractera/fractera-custom-item-starter.git', native: 'https://github.com/Fractera/fractera-native-item-starter.git' }

/** Parse `tag:<kind>:<version>`; null — not a tag check. */
function tagOf(check) {
  const m = /^tag:(custom|native):(v\d+\.\d+\.\d+)$/.exec(String(check ?? ''))
  return m ? { kind: m[1], version: m[2], repo: REPOS[m[1]] } : null
}

/** Whether the release tag is on GitHub. `run` is replaceable for tests. → { ok: boolean, reason?: string } */
function tagSeen(check, run = (args) => execFileSync('git', args, { encoding: 'utf8', timeout: 20_000, stdio: ['ignore', 'pipe', 'ignore'] })) {
  const t = tagOf(check)
  if (!t) return { ok: false, reason: 'not-a-tag-check' }
  try {
    const out = String(run(['ls-remote', t.repo, `refs/tags/${t.version}`]))
    return out.trim() ? { ok: true } : { ok: false, reason: `no ${t.kind} ${t.version} on GitHub yet` }
  } catch (e) {
    return { ok: false, reason: `GitHub did not answer: ${String(e?.message ?? e).split('\n')[0].slice(0, 120)}` }
  }
}

module.exports = { tagOf, tagSeen, REPOS }
