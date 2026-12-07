---
name: marketplace
description: "Both natures. The Fractera marketplace as one map of three sides: the store on fractera.ai (one for everybody), the client element «Маркетплейс» pre-installed in every project, and the core (the payer's window, the node-signed talk with the store, the install of a bought starter). Load it when a need no element here covers may be met by a starter; when the person or an element says «найди стартер», «купить», «продать» or «предложить свой элемент», «как работает маркетплейс»; asks a starter's price, a refund or the install of a bought one; and on the node that holds the store, when its store element must learn the standard it serves."
---

# The Fractera marketplace — one map of three sides

**Process: both.** Searching and explaining is work; a purchase, an install or an application changes the node (build) and waits the
person's yes. Built under core step 862; what works today is in §8 — never promise more than it says.

Roma, 2026-11-27: «Вся концентрация дальнейшей работы только на реализации маркетплейса» (Telegram 1496) · «два элемента — магазин
Fractera … и нативный клиент маркетплейса в каждом проекте» (his decisions 09:33–09:37 through the store) · «навык который пишет
трехстороннее взаимодействия маркетплейса … должен существовать как внутри узла так и внутри каждого стартового нативного и кастомного
элемента» (1514) · «опубликовать его с стандартными API … а у Fractera просто обновить ядро» (1516).

## 1. The three sides

| Side | Where | Holds | Never |
|---|---|---|---|
| **The store** | one native element on fractera.ai (`f2f-marketplace.fractera.ai`) | the catalogue of starters, search v2, the storefront, applications and their research, the checkout (Fractera's Stripe), the 50/50 split | sells a ready solution; calls a project; holds a buyer's card |
| **The client «Маркетплейс»** | a native element pre-installed in every project, `provides: market-client` | the recommendations list (keep · delete · «в корзину»), the cart (one copy of a starter), the history of choices, search in its own bot | calls the store itself, pays, installs, holds a key |
| **The core** | every node | the node's identity (Ed25519, step 855) and every signed call to the store, the payer's window, the pull of the order status, the install | takes a card; installs before the store says «paid» and the sha256 matches |

The core finds the client by its `provides`, never by its id (CLAUDE.md §3). On a server every element is walled (811); a bought starter
is one more walled element, never a privileged one.

## 2. What is sold

- **Starters only** (R-01): the minimum sufficient function for further development, told plainly. A ready solution is never sold or
  discussed — not in Fractera, not in Lagrix.
- **The validator** (R-02): the name and the repository name end with «starter»; the Fractera build structure on Claude Code with a
  subscription.
- **One copy per buyer** (R-05): a bought starter is «куплен» and installs again for free, never sold twice.
- Every starter is researched before publication and at every update, at the author's expense, on the strongest model through an API;
  the report is open before purchase, and Fractera's guarantee reaches no further than it.
- An empty answer is the honest «nothing yet» — never a look-alike in its place.
- **root is an ordinary custom element** — never a type of starter and never a privilege (Roma, 2026-11-30, Telegram 2285–2287).
  Whoever wants their own site or app buys (or creates) a custom starter and chooses themselves the internet address it answers at.

## 3. The roads

1. **A builder meets a task nobody here does.** The element raises `need` (skill `handle-need`). Its brothers lack it → the core asks the
   client → the client's search goes through the core, signed, to the store's v2 with the history of choices for that task (and to Lagrix
   — simulated, marked) → rows land in the list «от: <element>, для: <its words>» → the element hears «рекомендовано, ждёт решения
   человека», with the links — never «куплено».
2. **The person asks** — «найди в маркетплейсе …» to the main bot, or in the client's own bot: the same search; cards with the name, what
   it does, the price, the usefulness for this context and the link to the starter's page; the same rows go into the list. Nothing is
   bought from a chat line. **Asked to show an element's or a starter's site — give its `page`, the author's own public page; never a
   page of the store** (Roma 2500: «никогда не показывать внутри маркетплейса какие ты собственные страницы»).
3. **The person buys.** The cart → «Оплатить» → the core asks the store for an order, signed → the payer's window (`npm run ask-person
   --href <checkout>`): the starters, the total, «вы покупаете для всего проекта», «стартер передаётся сразу; возврата нет, кроме
   случаев, когда этого требует закон» → their «Готово» → the core pulls the order status, signed → paid → the archive of the validated
   version, signed → its sha256 equals the store's record → it becomes a template of the project, a new element is born from it → the
   client marks it «куплен», the asking element hears «готово — <element>, его двери».
4. **An author offers a starter.** An own native element: «Предложить в маркетплейсе» (Build → f2f, step 854) or its `npm run
   market:offer` → Web2 (Fractera) or Web4 (Lagrix, simulated) → the application, signed, to the store's queue → the creator checks it
   personally → the research → published with the author mark. A custom element does not offer itself (Roma, 854). The author's private
   repository is read through Fractera's GitHub App the author installs on it — no token handed over (v1.4).

   **A paid element is built and tested in a public repository, where GitHub's checks are free; when its tests are finished, it becomes
   private and stays so** (Roma, 2026-11-29, Telegram 2140, 2142). The person hears it at their first thought of a sale, not at the
   application: from the element's agent, or from you when they say it to you, always with the warning that anyone may copy the code
   while it is public and that public forks made then stay public. Before it goes public, its whole history is read for keys and
   personal data. The whole text — the element skill `use-marketplace` §4.

   **Its landing comes first, and it is the author's own work:** the element's public page, built in that element with the author's
   resources; its link is the field `page` of the application (v1.3), and the store shows that page inside itself. There is no second
   landing. Roma, 2026-11-29: «любой кто построит элемент обязан построить его морду, то есть публичную страницу»; «пользователь сам
   создает landing и от того насколько он качественный и привлекательный в первую очередь зависит продажа». Tell every author so together
   with the 50/50 shares, before they apply. What makes the page ready — the element skill `use-marketplace` §4. Never hand a starter's
   landing to the store or to another node as a task.

## 4. Money — Roma's rules

One-time price set by the author, no subscription; free starters exist and take the same road without paying; one payment per cart;
card through Fractera's Stripe only for now (USDC through Lagrix — not now); shares 50/50; no refund unless the law requires it — a
failed install is repeated for free; the payer agrees to immediate delivery on the window and on the checkout page. Paying is always the
person's own act in a window. Whoever pays buys for the whole project (the law of 822).

## 5. The standard

`references/store-contract-v1.md` — the signed envelope, search v2 (signed form and `history`), purchase, order status, archive,
application, the limits; `references/store-contract-v1.1.md` — v1 plus one refusal: 503 `replay-check-unavailable` (the store's
proposal, accepted 2026-11-27); `references/store-contract-v1.2.md` — the free path as the store built it (`cart: [{ slug }]`,
`items`, `paid`, `already-ordered`, the archive by `slug`) and the new list of a node's orders; `references/store-contract-v1.3.md` — moderation in five statuses waiting for Roma;
`references/store-contract-v1.4.md` — private starter repositories read through Fractera's GitHub App (manifest flow, one-hour
installation tokens; authors install the App instead of handing over a token); `references/store-contract-v1.5.md` — a priced order
always comes with a Stripe Checkout link, an unpaid order never stands in the way (a new purchase replaces it, `replaces`; 409 only for a paid
starter), the order status carries the live link, `page` is the author's on every path, the store's card frames the author's page (step
881); `references/store-contract-v1.6.md` — one fixed note «Как стартер работает в проекте» on every card (installed once, serves every
element, each element pays outside services with its own key — the same words in the payer's window, `STARTER_RULES`) and `a2a` per
starter from its passport's `network` (built for the Lagrix network or not; no declaration, no listing — step 920, Roma 4202). `references/store-contract-v1.7.md` — «Просмотр» opens the author's page in a new tab, never a
frame; a native starter's public page has no sign-in (step 925, Roma 4442). Every call to the store is made by the core and signed with the node's identity; the store never calls a
project — the project pulls.

## 5a. Who builds what

`references/who-builds-what.md` — the quartet (the creator agent who leads by Roma's word of 2026-11-27, the client, the main agent of
fractera.ai, the store; the Stripe element of fractera.ai as a helper), who adds the test starters and where the test purchases run.

## 6. Four lenses of this map

1. **The core** — this skill (the main agent).
2. **Every element, native and custom** — the element skill `use-marketplace`, one text written from the core into both templates (step
   862-6): as a buyer — `need`, never buy, install or call the store; as an author — the offer road of §3.4 (own native only).
3. **The client** — its own skill in its repository: its doors, data, pages and bot.
4. **The store** — this map and the standard, from its side.

## 7. On the node that holds the store (fractera.ai)

The store element cannot read the core's skills. When the person asks (one word is enough — «передай магазину стандарт»), hand it the
standard with a build task: `npm run task -- <the store's id> "Build process: the store standard v1 of the core's skill marketplace —
build the doors it names and answer which you take as written: <the text of references/store-contract-v1.md>"`, then bring its answer
to the person. Never on your own initiative. The standard is long: a task line was cut at §7 on 2026-11-27 — send it in parts (§0–§6,
then §7–§8) and ask the store to confirm it holds every section. On that node the store takes no payment itself: it asks its node's
Stripe element (the only holder of Stripe keys there) to create the checkout on Fractera's account and to say whether it is paid.

## 8. What works today (rewrite this section with every substep of 862)

Measured 2026-11-27 ~19:30 UTC; the history lives in git and in the core's state record.
- **The store (fractera.ai), live:**
  - search v2, signed, through OpenAI, with history;
  - the catalogue: two test starters at $0, `fractera-test-post-starter` and `fractera-test-image-starter`, both v0.1.0;
  - purchase (a free cart is paid at once; 409 `already-ordered` on a repeat), order status, archive (the top folder is `<slug>-<tag>`);
  - `apply` and `orders`.
  - Moderation of applications in five statuses (standard v1.3) is being built by the store.
  - Priced starters (measured 2026-12-01 on aifa.dev): the $7 order came without a Checkout link and its repeat got 409 for the unpaid
    order — the buyer was stuck; v1.5 (step 881) is the store's fix, built by its agent. Until its answer, say a paid purchase is not proven live.
- **The core:**
  - `npm run market -- "<task>"`: signed search.
  - `npm run market -- --for <element> "<task>"`: the rung through the client.
  - `npm run market -- install <order> [<slug>] [--again]`: signed order and archive, sha256 against the order and the header, a
    checked unpack into `data/node/starters/`, an element born from it. Proven live: `mpso1` from the post starter.
  - The doors `/api/node/market/{search,purchase,order,install,orders}`: the node key, or the element that provides
    `market-client`. The payer's window for a priced cart is proven only against a stub.
- **The client «Маркетплейс»** (`Fractera/fractera-market-client-starter`, pinned in the registry as a required element; every node
  update moves it to the pin):
  - doors: recommend, recommendations, choice, cart, history, summary; its search goes through the core's signed doors
    (`lib/market/store.mjs` → `/api/node/market/*`);
  - pages since v0.1.2 (2026-11-27): «Рекомендованные элементы» (search; keep · delete · «В корзину»), «Корзина» (one button —
    «Получить» for a free cart, «Оплатить» for a priced one → the core's payer window), «Купленные»; a public start page since its step 7;
  - before you say a part of it is not built, open its page or read its version (`npm run card -- market`, its `/api/health`): a skill
    text can be older than the code (✗ 2026-12-01: aifa.dev's agent said «only doors, no «Оплатить»» from this list, stale since 27 Nov).
- **Not built yet, say so plainly:**
  - applications sent from a native element (862-5): the 854 form still keeps them on the node;
  - paid starters end to end: the payer's window is proven only against a stub; the live test is core step 868-6;
  - the store's card as the author's page in a WebView (868-5c, Roma 2500): today the store draws its own technical card;
  - an element as the buyer: Roma's 2484 changed law 822 — built in core step 880, until then the element asks by `need`.
- Lagrix: simulated (`npm run lagrix`).

## 9. Never

An element buys, installs or calls the store; a key or token through any door of the marketplace; a price, a seller or a guarantee
promised in Fractera's name beyond what the store returned; a simulated rung told as a real offer; the store's «nothing yet» replaced
by an invented starter.
