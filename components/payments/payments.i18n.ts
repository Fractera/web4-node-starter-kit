// СЛОВА «НАСТРОЙКИ → ПЛАТЕЖИ» (530-1): Web2 — ключи Stripe, Web3 — кошелёк узла. Одни у элемента и у главного агента.
// `en` основа, `ru` перевод.
// 573-4: ключи живут только в нативном элементе Stripe; ключ агента — для инструментов MCP Stripe его агента. Пути панели Stripe — по
// первоисточнику (docs.stripe.com/keys, /webhooks, прочитано 2026-10-23): вебхуки теперь в Workbench, «Developers → Webhooks» устарело.

// 869 (the owner, 2026-11-28, Telegram 1870/1873): the page in the architect panel's own style — the mode first (what test and live
// are, how the switch happens), then a row per key (set — green), a link to the exact Stripe page under each key, the agent key in
// plain words, and four short lines of how it works. Paths by the primary source (docs.stripe.com/keys, /webhooks, /mcp, read
// 2026-11-28): API keys — dashboard.stripe.com/apikeys, webhooks — the Webhooks tab of Workbench, dashboard.stripe.com/webhooks.
export type StripeKeyName = "STRIPE_SECRET_KEY" | "STRIPE_PUBLISHABLE_KEY" | "STRIPE_WEBHOOK_SECRET" | "STRIPE_AGENT_API_KEY"
export type StripeRow = { title: string; text: string }
export type StripeKeyWords = { label: string; hint: string; where: string; href: string }

export type StripeWords = {
  modeTitle: string
  modeLine: string
  modeNow: Record<"test" | "live" | "none", string>
  modeRows: { test: StripeRow; live: StripeRow; switch: StripeRow }
  keysTitle: string
  keysLine: string
  keys: Record<StripeKeyName, StripeKeyWords>
  openInStripe: string
  isSet: string
  notSet: string
  save: string
  saving: string
  saved: string
  mcpOn: string
  mcpNoScript: string
  mcpFailed: string
  failed: string
  errors: Record<string, string>
  loading: string
  loadFailed: string
  howTitle: string
  howLine: string
  how: StripeRow[]
}

export type PaymentsWords = { stripe: StripeWords; web3ElementNote: string; web3CoreNote: string; notBorn: string }

const UI: Record<"en" | "ru", PaymentsWords> = {
  en: {
    stripe: {
      modeTitle: "Mode",
      modeLine: "The keys themselves set the mode: test keys — test, live keys — real money.",
      modeNow: { test: "Now: test", live: "Now: live", none: "No keys yet" },
      modeRows: {
        test: { title: "Test", text: "Keys sk_test_ and pk_test_ from a Stripe sandbox. Pay with the card 4242 4242 4242 4242, any future date and any CVC: no real money moves. Start here." },
        live: { title: "Live", text: "Keys sk_live_ and pk_live_. Buyers pay with real cards and the money comes to your Stripe account. Stripe takes real payments once the account is activated." },
        switch: { title: "How to switch", text: "In Stripe, switch between the sandbox and live at the top left. Then paste here the secret and the publishable key of that mode together, and a new webhook secret: each mode has its own event destination. A single key of the other mode is refused, so the node never runs half in test and half live." },
      },
      keysTitle: "Keys",
      keysLine: "Green — set. The values never come back to this page.",
      keys: {
        STRIPE_SECRET_KEY: { label: "Secret key", hint: "sk_test_… or sk_live_… (a restricted key rk_… works too). Checked with Stripe before it is saved.", where: "Stripe → API keys → Secret key → Reveal.", href: "https://dashboard.stripe.com/apikeys" },
        STRIPE_PUBLISHABLE_KEY: { label: "Publishable key", hint: "pk_test_… or pk_live_… — the same mode as the secret key.", where: "Stripe → API keys → Publishable key.", href: "https://dashboard.stripe.com/apikeys" },
        STRIPE_WEBHOOK_SECRET: { label: "Webhook signing secret", hint: "whsec_…", where: "Stripe → Workbench → Webhooks → your destination https://stripe.<your domain>/api/stripe-webhook (events checkout.session.completed and charge.refunded) → Signing secret → Reveal.", href: "https://dashboard.stripe.com/webhooks" },
        STRIPE_AGENT_API_KEY: { label: "Agent key — optional", hint: "rk_test_… or rk_live_…, the same mode as the secret key. Payments work without it.", where: "It lets this element's agent work in your Stripe itself — products, payments, refunds — and Stripe holds payouts, refunds and account changes until you approve them. Create it: Stripe → API keys → Create restricted key → mark it as a key for an AI agent (it gets the Agent badge) → give only the rights it needs. From January 11, 2027 Stripe's tools for agents accept only such keys.", href: "https://dashboard.stripe.com/apikeys" },
      },
      openInStripe: "Open in Stripe",
      isSet: "set",
      notSet: "not set",
      save: "Save",
      saving: "Checking with Stripe…",
      saved: "Saved — it works now, no deploy needed.",
      mcpOn: "The agent gets the Stripe tools in its next session.",
      mcpNoScript: "This version of the element has no Stripe tools for its agent yet — update the element.",
      mcpFailed: "The agent's Stripe tools were not set up — ask the element's agent to run «npm run mcp:stripe».",
      failed: "Not saved:",
      errors: {
        empty: "fill in at least one key",
        "bad-secret": "the secret key must start with sk_test_, sk_live_, rk_test_ or rk_live_",
        "bad-publishable": "the publishable key must start with pk_test_ or pk_live_",
        "bad-webhook": "the webhook secret must start with whsec_",
        "bad-agent": "the agent key must start with rk_test_ or rk_live_",
        "mode-mismatch": "the secret and publishable keys are from different modes (test and live)",
        "mode-switch-pair": "this key is of the other mode — to switch, paste the secret and the publishable key of that mode together",
        "agent-mode-mismatch": "the agent key and the secret key are from different modes (test and live)",
        "key-rejected": "Stripe rejected the secret key",
        "agent-rejected": "Stripe rejected the agent key",
        "probe-failed": "Stripe did not answer — try again in a minute",
        "unknown-target": "this element does not keep Stripe keys",
        "temporary-address": "keys are entered only on the node's machine or on your own domain, not through a temporary address",
      },
      loading: "Asking which keys are set…",
      loadFailed: "Could not read the keys' state.",
      howTitle: "How it works",
      howLine: "Four things worth knowing.",
      how: [
        { title: "Where the keys live", text: "Only in this Stripe element, on the node's machine. Nobody else sees them, Fractera included." },
        { title: "Who uses them", text: "Every element of the node takes card payments through this element's doors. The keys never go to them." },
        { title: "Why the webhook", text: "Stripe tells this element that a payment went through or was refunded. Without the signing secret it accepts no event." },
        { title: "When a key starts working", text: "Right after «Save», without a deploy. The agent key — in the agent's next session. To stop a key, choose «Expire key» for it in Stripe." },
      ],
    },
    web3ElementNote: "By default the element works with the node wallet, as with the GitHub token and the OpenAI key; its own wallet takes precedence, and once it is removed the element works with the node wallet again.",
    web3CoreNote: "The same wallet is set in «Passport → Main wallet»: the node's wallet, which every element works with unless it has its own.",
    notBorn: "The element is not born yet: it has no folder to keep keys in.",
  },
  ru: {
    stripe: {
      modeTitle: "Режим",
      modeLine: "Режим задают сами ключи: тестовые — тест, реальные — настоящие деньги.",
      modeNow: { test: "Сейчас: тест", live: "Сейчас: реальный", none: "Ключей ещё нет" },
      modeRows: {
        test: { title: "Тестовый", text: "Ключи sk_test_ и pk_test_ из песочницы Stripe. Оплата картой 4242 4242 4242 4242, любой будущей датой и любым CVC: настоящие деньги не движутся. Начинайте с него." },
        live: { title: "Реальный", text: "Ключи sk_live_ и pk_live_. Покупатели платят настоящими картами, деньги приходят на ваш аккаунт Stripe. Настоящие платежи Stripe принимает после активации аккаунта." },
        switch: { title: "Как переключить", text: "В Stripe переключите песочницу и реальный режим слева вверху. Затем вставьте сюда вместе секретный и публикуемый ключ этого режима и новый секрет вебхука: у каждого режима свой адрес событий. Одиночный ключ другого режима узел не примет — он никогда не работает наполовину в тесте, наполовину в реальном." },
      },
      keysTitle: "Ключи",
      keysLine: "Зелёным — заданные. Значения на эту страницу не возвращаются никогда.",
      keys: {
        STRIPE_SECRET_KEY: { label: "Секретный ключ", hint: "sk_test_… или sk_live_… (подойдёт и ограниченный ключ rk_…). До сохранения проверяется у Stripe.", where: "Stripe → API keys → Secret key → Reveal.", href: "https://dashboard.stripe.com/apikeys" },
        STRIPE_PUBLISHABLE_KEY: { label: "Публикуемый ключ", hint: "pk_test_… или pk_live_… — того же режима, что и секретный.", where: "Stripe → API keys → Publishable key.", href: "https://dashboard.stripe.com/apikeys" },
        STRIPE_WEBHOOK_SECRET: { label: "Секрет подписи вебхука", hint: "whsec_…", where: "Stripe → Workbench → Webhooks → ваш адрес https://stripe.<ваш домен>/api/stripe-webhook (события checkout.session.completed и charge.refunded) → Signing secret → Reveal.", href: "https://dashboard.stripe.com/webhooks" },
        STRIPE_AGENT_API_KEY: { label: "Ключ агента — необязательно", hint: "rk_test_… или rk_live_…, того же режима, что и секретный. Платежи работают и без него.", where: "С ним агент этого элемента сам работает в вашем Stripe — товары, платежи, возвраты, — а выплаты, возвраты и смену настроек аккаунта Stripe задерживает до вашего одобрения. Как создать: Stripe → API keys → Create restricted key → отметить, что ключ для ИИ-агента (у него появится метка Agent) → дать только нужные права. С 11 января 2027 инструменты Stripe для агентов принимают только такие ключи.", href: "https://dashboard.stripe.com/apikeys" },
      },
      openInStripe: "Открыть в Stripe",
      isSet: "задан",
      notSet: "не задан",
      save: "Сохранить",
      saving: "Проверяю у Stripe…",
      saved: "Сохранено — действует сразу, без развёртывания.",
      mcpOn: "Инструменты Stripe появятся у агента в его следующей сессии.",
      mcpNoScript: "В этой версии элемента инструментов Stripe для агента ещё нет — обновите элемент.",
      mcpFailed: "Инструменты Stripe для агента не настроены — попросите агента элемента выполнить «npm run mcp:stripe».",
      failed: "Не сохранено:",
      errors: {
        empty: "заполните хотя бы один ключ",
        "bad-secret": "секретный ключ начинается с sk_test_, sk_live_, rk_test_ или rk_live_",
        "bad-publishable": "публикуемый ключ начинается с pk_test_ или pk_live_",
        "bad-webhook": "секрет вебхука начинается с whsec_",
        "bad-agent": "ключ агента начинается с rk_test_ или rk_live_",
        "mode-mismatch": "секретный и публикуемый ключи из разных режимов (тест и реальный)",
        "mode-switch-pair": "этот ключ другого режима — чтобы переключить, вставьте вместе секретный и публикуемый ключ этого режима",
        "agent-mode-mismatch": "ключ агента и секретный ключ из разных режимов (тест и реальный)",
        "key-rejected": "Stripe отверг секретный ключ",
        "agent-rejected": "Stripe отверг ключ агента",
        "probe-failed": "Stripe не ответил — попробуйте через минуту",
        "unknown-target": "этот элемент не хранит ключи Stripe",
        "temporary-address": "ключи вводятся только на компьютере узла или на вашем домене, не через временный адрес",
      },
      loading: "Спрашиваю, какие ключи заданы…",
      loadFailed: "Не удалось прочитать состояние ключей.",
      howTitle: "Как это работает",
      howLine: "Четыре вещи, которые стоит знать.",
      how: [
        { title: "Где живут ключи", text: "Только в этом элементе Stripe, на компьютере узла. Больше их не видит никто, Fractera тоже." },
        { title: "Кто ими пользуется", text: "Каждый элемент узла принимает оплату картой через двери этого элемента. Сами ключи им не передаются." },
        { title: "Зачем вебхук", text: "Так Stripe сообщает этому элементу, что оплата прошла или деньги вернули. Без секрета подписи событие не принимается." },
        { title: "Когда ключ начинает работать", text: "Сразу после «Сохранить», без развёртывания. Ключ агента — в следующей сессии агента. Остановить ключ — «Expire key» у него в Stripe." },
      ],
    },
    web3ElementNote: "По умолчанию элемент работает кошельком узла — так же, как токеном GitHub и ключом OpenAI; свой кошелёк элемента сильнее, а удалив его, элемент снова работает кошельком узла.",
    web3CoreNote: "Тот же кошелёк настраивается в «Паспорт → Главный кошелёк»: кошелёк узла, которым работает каждый элемент, если у него нет своего.",
    notBorn: "Элемент ещё не родился: у него нет папки, где хранить ключи.",
  },
}

export function paymentsUi(lang: string): PaymentsWords {
  return lang === "ru" ? UI.ru : UI.en
}
