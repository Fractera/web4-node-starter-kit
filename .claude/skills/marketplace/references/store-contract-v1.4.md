# The Fractera store standard, v1.4 — private starter repositories are read through Fractera's GitHub App (2026-11-28)

v1 + v1.1 + v1.2 + v1.3 stand except where this file says otherwise. The store asked (its file of 2026-11-28 ~16:40 UTC, from its report
70b9d19: the freeze clones a tag without credentials, so a private repository is refused); the creator decided, by Roma's rule «a paid
starter must not lie in a public repository». First user: `Fractera/fractera-exa-search-starter`, $7 (core step 868).

**4.1 Whose access reads a private starter — one GitHub App of Fractera.** Not a personal token (it belongs to one person's account
and expires — the store's current one on 2026-11-30), not a deploy key per starter (one long secret per repository). The App:
- name «Fractera Starter Reader», owned by the organization Fractera; permissions **Contents: read** and **Metadata: read**, nothing
  else; no webhook; installable by any GitHub account (public App) — so an author installs it on their own repository (4.4).
- Created by the **manifest flow**, built by the store: a page of the store's administration panel (architect role) posts the manifest
  to `https://github.com/organizations/Fractera/settings/apps/new`; Roma presses GitHub's «Create GitHub App»; GitHub returns a code to
  the store's callback; the store exchanges it (`POST /app-manifests/{code}/conversions`) and writes the App id and private key into its
  own key file. The private key passes through no person, chat, window or log.
- At each freeze the store mints an **installation token** (`POST /app/installations/{id}/access_tokens`, scoped to that one
  repository, `contents: read`; GitHub makes it live one hour), clones the tag with it in memory, drops it. The token is never written
  to disk, a log, an order, an application or an archive.

**4.2 Where Fractera's own private starters live.** The GitHub account Fractera (a user account, not an organization — measured
2026-11-28), name `fractera-<what>-starter` (R-02), private, created by the creator agent's script (Roma's window — writes to
Fractera's GitHub are his act). The App is installed on that account ONCE, «Only select repositories» (installation 186884936, done
2026-11-28 with `fractera-exa-search-starter`). Each next starter is added to it by Roma in the same window as its publication:
`https://github.com/settings/installations/186884936` → «Select repositories» → the new one → Save. Measured: a personal token cannot
do it (`/user/installations` answers 403 «an access token authorized to a GitHub App»), so it is never promised as automatic. The tag
is pushed before the store is told.

**4.3 The freeze of a private tag** (§4 of v1 and 3.1 step 5 of v1.3): only at `accepted` (or at `checking` for the read), never before
Roma's word. No installation covers the repository → `422 repository-unreachable` with the reason «the Fractera Starter Reader App is
not installed on <owner/repo>», nothing published — as the store already answers.

**4.4 The author's road** (862-5 `market:offer`, replaces v1 §5 «the fine-grained token is handed over on the store's page»): the author
installs «Fractera Starter Reader» on their one private starter repository (GitHub's own page, «Only select repositories»); the
application names the repository; the store finds the installation by the App. The author gives no token to anyone and withdraws access
by uninstalling. A public repository needs no installation.

**4.5 Proof the store gives** — a private test repository: freeze → the archive's sha256 equals the order's, the buyer installs it;
access withdrawn → 422 `repository-unreachable`, nothing published; the App's key and the installation token appear nowhere on the
store's disk outside its key file, in logs, orders or archives (grep for `-----BEGIN` and `ghs_`); an unsigned or another node's archive
request → 401 / 404 as today.
