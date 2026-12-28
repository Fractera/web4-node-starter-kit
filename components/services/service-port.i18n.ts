// СЛОВА ОСТРОВКА, ПОКАЗЫВАЮЩЕГО ПОРТ СЛУЖБЫ — рядом с самим островком (264-1).
//
// 🔒 ПОЧЕМУ СЛОВА ЗДЕСЬ, А НЕ В `_data` СТРАНИЦЫ. `_data` несёт слова СТРАНИЦЫ —
// заголовок, вступление и темы. Островок переиспользуемый: тот же вопрос «на
// каком порту живёт этот элемент» встанет у раздела «Данные» и у любого следующего
// сменного элемента. Приём тот же, что у лестницы домена и слов cookie-баннера.
//
// 🔒 МОДУЛЬ СЕРВЕРНЫЙ. Островок получает уже выбранный язык пропсами — в браузер
// уезжает один набор строк, а не словарь; за этим следит `check:lang-delivery`.

// 289-3: имя службы подставляется — островок стоит на главной вкладке каждой службы (вход, данные, сайт, новые);
// добавлена секция «адрес в интернете».
export type ServicePortWords = {
  /** пока ответ двери не пришёл */
  loading: string
  /** «служба такая-то живёт на порту» — `{port}` подставляется */
  onPort: string
  /** элемента нет в составе узла */
  absent: string
  /** элемент в составе, но порт ещё не назначен — установка не выполнена */
  notInstalled: string
  /** дверь не ответила: сказать честно, а не подставить правдоподобное число */
  unknown: string
  /** одна фраза о том, почему число спрашивается, а не написано */
  note: string
  /** секция «адрес в интернете» (289-3) */
  /** заголовок карточки порта (289-6) */
  portTitle: string
  reach: {
    title: string
    asking: string
    local: string
    cloudflare: string
    /** 749-3: the node's domain is held by the dedicated server's nginx. */
    server: string
    /** 749-3: a dedicated server before its domain — no internet address yet, and never «localhost». */
    serverNoDomain: string
    /** 749-3: the record the person adds at the registrar when the node has no Cloudflare key: `{type} {name} → {value}`. */
    addRecord: string
    address: string
    live: string
    notConnected: string
    noDns: string
    noRoute: string
    notAnswering: string
    cannotCheck: string
    notAllowed: string
    check: string
    connect: string
    connecting: string
    connectFailed: string
    /** 2026-10-01: Cloudflare отказал ключу узла в доступе к туннелю (1001 Not authorized) — объяснение и путь к замене ключа. */
    connectNoTunnel: string
    connectKeyLink: string
    /** 864: on a server the name points here, yet it holds no certificate — HTTPS cannot answer. */
    noCert: string
    /** 864: the button that issues the name's certificate (nginx, public DNS, Let's Encrypt, the HTTPS check). */
    issue: string
    /** 864: a certificate run of the server is working right now. */
    issuing: string
  }
}

const NAMES: Record<string, Record<string, string>> = {
  en: { auth: "Your sign-in service", data: "Your data service", config: "Your settings service", graph: "Your knowledge graph", storage: "Your file storage", vectors: "Your vector store", cache: "Your fast store", memory: "Your deep memory", embeddings: "Your vector model", stripe: "Your payments service", market: "Your marketplace", mail: "Your mail", browser: "Your browser", root: "Your site", default: "This service" },
  ru: { auth: "Ваша служба входа", data: "Ваша служба данных", config: "Ваша служба настроек", graph: "Ваш граф знаний", storage: "Ваше хранилище файлов", vectors: "Ваше векторное хранилище", cache: "Ваше быстрое хранилище", memory: "Ваша глубокая память", embeddings: "Ваша модель векторов", stripe: "Ваша служба платежей", market: "Ваш маркетплейс", mail: "Ваша почта", browser: "Ваш браузер", root: "Ваш сайт", default: "Эта служба" },
}

const DICT: Record<string, ServicePortWords> = {
  en: {
    loading: "Asking the node…",
    onPort: "{name} lives on port {port}.",
    absent: "This node does not carry this service yet.",
    notInstalled: "The service is part of this node, but it has not been installed yet — no port is assigned.",
    unknown: "The node did not answer just now, so the port is unknown. Nothing is guessed here: a plausible number would read as a checked fact.",
    note: "The number is asked of the node on every visit, never remembered: the installer may hand the element a different port, and a remembered one would knock at an empty door.",
    portTitle: "Port on this machine",
    reach: {
      title: "Address on the internet",
      asking: "Checking the address…",
      local: "The node works on this machine only: it has no domain of its own. Address on this machine: {url}",
      cloudflare: "The node is served through Cloudflare.",
      server: "The node runs on a dedicated server: its nginx serves this name.",
      serverNoDomain: "The node runs on a dedicated server that has no domain of its own yet: the element gets an internet address once the domain is switched on in «Dedicated server activation».",
      addRecord: "The record is not in DNS yet — add it at your registrar: {type} {name} → {value}. The certificate follows by itself once the name leads to the server.",
      address: "Address:",
      live: "The address answers from the internet.",
      notConnected: "The name is not connected yet:",
      noDns: "no DNS record",
      noRoute: "no tunnel route",
      notAnswering: "The name is connected, but the address does not answer (code {code}).",
      cannotCheck: "Cannot check now: {reason}.",
      notAllowed: "The check is open to the architect.",
      check: "Check connection",
      connect: "Connect",
      connecting: "Connecting…",
      connectFailed: "Could not connect: {reason}.",
      connectNoTunnel: "Could not connect: the node's Cloudflare key cannot manage the tunnel. Replace the key — the screen shows how.",
      connectKeyLink: "Open Hosting → Domain",
      noCert: "The name leads to the server, but it has no certificate yet — HTTPS cannot answer.",
      issue: "Issue the certificate",
      issuing: "The certificate is being issued — about a minute…",
    },
  },
  ru: {
    loading: "Спрашиваю узел…",
    onPort: "{name} живёт на порту {port}.",
    absent: "В составе этого узла такой службы пока нет.",
    notInstalled: "Служба входит в состав узла, но ещё не установлена — порт ей не назначен.",
    unknown: "Узел сейчас не ответил, и порт неизвестен. Правдоподобное число здесь не подставляется: его читают как проверенный факт.",
    note: "Число спрашивается у узла при каждом заходе и никогда не помнится: установщик может назначить элементу другой порт, а запомненный стучался бы в пустоту.",
    portTitle: "Порт на этой машине",
    reach: {
      title: "Адрес в интернете",
      asking: "Проверяю адрес…",
      local: "Узел работает только на этой машине: своего домена у него нет. Адрес на машине: {url}",
      cloudflare: "Узел обслуживается через Cloudflare.",
      server: "Узел работает на выделенном сервере: это имя обслуживает его nginx.",
      serverNoDomain: "Узел работает на выделенном сервере, своего домена у него пока нет: адрес в интернете появится, когда домен будет подключён на странице «Активация выделенного сервера».",
      addRecord: "Записи ещё нет в DNS — добавьте её у регистратора: {type} {name} → {value}. Сертификат появится сам, когда имя начнёт вести на сервер.",
      address: "Адрес:",
      live: "Адрес отвечает из интернета.",
      notConnected: "Имя ещё не подключено:",
      noDns: "нет записи DNS",
      noRoute: "нет маршрута туннеля",
      notAnswering: "Имя подключено, но адрес не отвечает (код {code}).",
      cannotCheck: "Проверить сейчас нельзя: {reason}.",
      notAllowed: "Проверка доступна архитектору.",
      check: "Проверить подключение",
      connect: "Подключить",
      connecting: "Подключаю…",
      connectFailed: "Подключить не удалось: {reason}.",
      connectNoTunnel: "Подключить не удалось: ключ Cloudflare узла не может управлять туннелем. Замените ключ — экран покажет как.",
      connectKeyLink: "Открыть «Хостинг → Домен»",
      noCert: "Имя ведёт на сервер, но сертификата у него ещё нет — HTTPS не может ответить.",
      issue: "Выпустить сертификат",
      issuing: "Выпускаю сертификат — около минуты…",
    },
  },
}

/** Слова островка на выбранном языке для службы `serviceId`; незнакомый язык честно деградирует до английского. */
export function servicePortWords(lang: string, serviceId = "auth"): ServicePortWords {
  const d = DICT[lang] ?? DICT.en
  const names = NAMES[lang] ?? NAMES.en
  return { ...d, onPort: d.onPort.replace("{name}", names[serviceId] ?? names.default) }
}
