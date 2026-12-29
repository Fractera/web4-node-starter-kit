// СЛОВА ПОЛОСЫ «ВЕРСИЯ УСТАРЕЛА» (шаги 368, 632-4). `en` основа, `ru` перевод; выбирает сервер и передаёт острову пропсом.
// 632-4 (владелец 2026-11-03): после «Sync fork» полоса предлагает обновление. 641-2 (владелец 2026-11-04): «кроме кнопки скрыть должно
// быть кнопка синхронизировать … если уже синхронизировано но не обновлено этот баннер должен получить кнопку обновить сборку ядра. Эта
// кнопка не активна до сих пор синхронизации не прошла … должна отправлять на вкладку развёртывание».
// 651-1 (владелец 2026-11-05: «отсутствует баннер … Он всегда существовал в нём было три кнопки … куда он исчез и почему?»): `even`.
export type OriginNoticeWords = {
  forkBehind: string
  sync: string
  nodeBehind: string
  rebuild: string
  rebuildWaitSync: string
  rebuildNothing: string
  check: string
  checking: string
  /** 646: on the temporary address the check and the update are refused — they run on this computer. */
  checkHere: string
  openHere: string
  /** 646: the door refused the check for another reason — `{reason}`. */
  checkRefused: string
  running: string
  /** 815-3: the press started the update, the door has not answered yet / the door refused the start — `{reason}`. */
  starting: string
  startRefused: string
  /** 815-3: the door took the press but the node never said «running» within 45 s. */
  startSilent: string
  /** 815-4: minutes since the update started — `{min}`. */
  minutes: string
  failed: string
  refused: string
  interrupted: string
  done: string
  /** 651-1: nothing is behind by the last mark — a quiet line, so «Check again» is never out of reach. `{date}` — the mark's time. */
  even: string
  /** 651-1: the fork was never compared with the original. */
  evenNever: string
  hide: string
  /** 873-5 (Roma 2198: «Макет принято работай»): the calm banner. `{version}` — the release the update brings (873-6). */
  available: string
  /** one muted line under a waiting or running update */
  returnsByItself: string
  whatsNew: string
  collapse: string
  /** the fold's last line: how long it takes and that the pages wait while the core builds */
  howItRuns: string
  /** `{version}`, `{stage}` */
  runningTo: string
  /** `{version}` — the release the node is on now */
  doneTo: string
  /** `{stage}`, `{reason}` — the node returned whole (yellow) */
  failedReturned: string
  returnedWhole: string
  /** `{reason}` — the node did not return fully (red) */
  failedPartial: string
  partialHelp: string
  retry: string
  log: string
  /** 743-4: the dry merge of the update, asked once when the node is behind — before anyone presses. */
  preflightChecking: string
  preflightOk: string
  /** `{files}` — the files where the merge would stop. */
  preflightStop: string
  /** 875 (Roma 2248, the mock 2288, his «Да» 2292): «Взять версию Fractera» for the files changed here and in Fractera */
  take: { button: string; title: string; keep: string; put: string; back: string; cancel: string; confirm: string }
  /** 814-5: the check refused for a reason that is no file (an element deploying, the network) — the reason itself, never an empty list */
  preflightRefused: string
  preflightUnknown: string
  stages: Record<string, string>
}

const DICT: Record<"en" | "ru", OriginNoticeWords> = {
  en: {
    forkBehind: "The original Fractera has {n} new changes that your fork does not have yet. Press «Sync the fork», on GitHub press «Sync fork», then «Check again» here. Everything keeps working as it is.",
    sync: "Sync the fork",
    nodeBehind: "Your fork is synced: {n} changes are waiting for this node. «Update» takes them from the fork, puts the elements on their new versions and rebuilds the core — about 10–15 minutes; the pages do not answer while the core builds.",
    rebuild: "Update",
    rebuildWaitSync: "Sync the fork first, then «Check again»",
    rebuildNothing: "Nothing to take: this node is on its fork's version",
    check: "Check again",
    checking: "Checking…",
    checkHere: "Checking the fork and updating the node work only on the node's machine — the panel here is read-only.",
    openHere: "Open on the node's machine",
    checkRefused: "The check was refused: {reason}",
    running: "The node is updating — stage «{stage}». While the core builds, these pages do not answer: open this page again in a few minutes.",
    starting: "Starting the update…",
    startRefused: "The update did not start: {reason}.",
    startSilent: "the node did not answer — open this page again in a minute",
    minutes: "{min} min",
    failed: "The update did not go through: {reason}",
    refused: "The update did not start: {reason}",
    interrupted: "The update was interrupted at stage «{stage}» (the computer was off or the process stopped). Check again and start it once more.",
    done: "The node is updated: {summary}",
    even: "The node matches the original Fractera as of {date}. The node does not ask GitHub by itself: press «Check again» to see whether there are new changes.",
    evenNever: "The fork has not been compared with the original Fractera yet: press «Check again».",
    hide: "Hide",
    available: "A new Fractera version {version} is available.",
    returnsByItself: "If the update does not go through, the node returns as it was by itself.",
    whatsNew: "What’s new",
    collapse: "Collapse",
    howItRuns: "The update takes about 10–15 minutes; while the core builds, these pages do not answer.",
    runningTo: "Updating to {version}: stage «{stage}»",
    doneTo: "The node is updated to Fractera {version} and checked itself.",
    failedReturned: "The update did not go through at stage «{stage}»: {reason}",
    returnedWhole: "The node returned as it was by itself and checked itself. You can try again at any moment.",
    failedPartial: "The update did not go through, and the node did not return fully: {reason}",
    partialHelp: "Open the update log or write to the main agent in Telegram.",
    retry: "Try again",
    log: "Update log",
    preflightChecking: "Checking whether the update will pass…",
    preflightOk: "A trial merge passed: the update will go through.",
    preflightStop: "A trial merge stops on files changed both here and in Fractera: {files}. The update would be refused; the node is untouched.",
    take: {
      button: "Take Fractera's version",
      title: "Take Fractera's version of {n} file(s)?",
      keep: "Your edits in them are kept as a separate package in the node's data (data/node/own-edits) — they can be brought back later, as a file or through the main agent.",
      put: "These files get Fractera's version, and the usual safe update starts at once.",
      back: "If the update does not go through, the node returns as it was — with your edits.",
      cancel: "Cancel",
      confirm: "Take and update",
    },
    preflightRefused: "The update check is put off: {reason}. The node is untouched.",
    preflightUnknown: "Could not check in advance whether the update will pass.",
    stages: { check: "check", fetch: "taking the fork", preflight: "trial merge", room: "room on the disk", backup: "backup", local: "local changes", merge: "merge", registry: "registry", migrate: "migrations", deps: "dependencies", guards: "build guards", elements: "elements", core: "core build", verify: "check after the build", arrivals: "new elements", after: "after the check", skills: "skills base", cleanup: "removing the copies", recover: "the return after a cut" },
  },
  ru: {
    forkBehind: "В оригинале Fractera {n} новых изменений, которых пока нет в вашем форке. Нажмите «Синхронизировать форк», на GitHub — «Sync fork», затем здесь «Проверить снова». Всё продолжает работать как есть.",
    sync: "Синхронизировать форк",
    nodeBehind: "Форк синхронизирован: {n} изменений ждут этот узел. «Обновить» заберёт их из форка, поставит элементы на новые версии и пересоберёт ядро — около 10–15 минут; пока собирается ядро, страницы не отвечают.",
    rebuild: "Обновить",
    rebuildWaitSync: "Сначала синхронизируйте форк, затем «Проверить снова»",
    rebuildNothing: "Забирать нечего: узел на версии своего форка",
    check: "Проверить снова",
    checking: "Проверяю…",
    checkHere: "Проверить форк и обновить узел можно только на компьютере узла — здесь пульт работает только на чтение.",
    openHere: "Открыть на компьютере, где стоит узел",
    checkRefused: "Проверка не выполнена: {reason}",
    running: "Узел обновляется — этап «{stage}». Пока собирается ядро, эти страницы не отвечают: откройте эту страницу снова через несколько минут.",
    starting: "Запускаю обновление…",
    startRefused: "Обновление не запустилось: {reason}.",
    startSilent: "узел не ответил — откройте эту страницу снова через минуту",
    minutes: "{min} мин",
    failed: "Обновление не прошло: {reason}",
    refused: "Обновление не начато: {reason}",
    interrupted: "Обновление прервано на этапе «{stage}» (компьютер выключался или процесс остановлен). Проверьте снова и запустите ещё раз.",
    done: "Узел обновлён: {summary}",
    even: "Узел совпадает с оригиналом Fractera на {date}. Сам узел GitHub не спрашивает: нажмите «Проверить снова», чтобы узнать, есть ли новые изменения.",
    evenNever: "Форк ещё не сравнивался с оригиналом Fractera: нажмите «Проверить снова».",
    hide: "Скрыть",
    available: "Доступна новая версия Fractera {version}.",
    returnsByItself: "Если обновление не пройдёт, узел сам вернётся как был.",
    whatsNew: "Что нового",
    collapse: "Свернуть",
    howItRuns: "Обновление идёт около 10–15 минут; пока собирается ядро, эти страницы не отвечают.",
    runningTo: "Обновляюсь до {version}: этап «{stage}»",
    doneTo: "Узел обновлён до Fractera {version} и проверил себя.",
    failedReturned: "Обновление не прошло на шаге «{stage}»: {reason}",
    returnedWhole: "Узел сам вернулся как был и проверил себя. Повторить можно в любой момент.",
    failedPartial: "Обновление не прошло, и узел вернулся не полностью: {reason}",
    partialHelp: "Откройте журнал обновления или напишите главному агенту в Telegram.",
    retry: "Повторить",
    log: "Журнал",
    preflightChecking: "Проверяю, пройдёт ли обновление…",
    preflightOk: "Пробное слияние прошло: обновление пройдёт.",
    preflightStop: "Пробное слияние останавливается на файлах, изменённых и здесь, и в Fractera: {files}. Обновление было бы отклонено; узел не тронут.",
    take: {
      button: "Взять версию Fractera",
      title: "Взять версию Fractera для {n} файл(ов)?",
      keep: "Ваши правки в них сохранятся отдельным пакетом в данных узла (data/node/own-edits) — их можно вернуть позже, файлом или через главного агента.",
      put: "В этих файлах встанет версия Fractera, и сразу начнётся обычное безопасное обновление.",
      back: "Если обновление не пройдёт, узел вернётся как был — вместе с вашими правками.",
      cancel: "Отмена",
      confirm: "Взять и обновить",
    },
    preflightRefused: "Проверка обновления отложена: {reason}. Узел не тронут.",
    preflightUnknown: "Заранее проверить, пройдёт ли обновление, не удалось.",
    stages: { check: "проверка", fetch: "забираю форк", preflight: "пробное слияние", room: "место на диске", backup: "копия несохранённого", local: "разбор несохранённого", merge: "слияние", registry: "реестр", migrate: "переходы версии", deps: "зависимости", guards: "сторожа сборки", elements: "элементы", core: "сборка ядра", verify: "проверка после сборки", arrivals: "новые элементы", after: "после проверки", skills: "база навыков", cleanup: "уборка копий", recover: "возврат после обрыва" },
  },
}

export function originNoticeWords(lang: string): OriginNoticeWords {
  return lang === "ru" ? DICT.ru : DICT.en
}
