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
  /** 743-4: the dry merge of the update, asked once when the node is behind — before anyone presses. */
  preflightChecking: string
  preflightOk: string
  /** `{files}` — the files where the merge would stop. */
  preflightStop: string
  /** 814-5: the check refused for a reason that is no file (an element deploying, the network) — the reason itself, never an empty list */
  preflightRefused: string
  preflightUnknown: string
  stages: Record<string, string>
}

const DICT: Record<"en" | "ru", OriginNoticeWords> = {
  en: {
    forkBehind: "The original Fractera has {n} new changes that your fork does not have yet. Press «Sync the fork», on GitHub press «Sync fork», then «Check again» here. Everything keeps working as it is.",
    sync: "Sync the fork",
    nodeBehind: "Your fork is synced: {n} changes are waiting for this node. «Update the core build» takes them from the fork, puts the elements on their new versions and rebuilds the core — about 10–15 minutes; the pages do not answer while the core builds.",
    rebuild: "Update the core build",
    rebuildWaitSync: "Sync the fork first, then «Check again»",
    rebuildNothing: "Nothing to take: this node is on its fork's version",
    check: "Check again",
    checking: "Checking…",
    checkHere: "Checking the fork and updating the node work only on this computer — the panel here is read-only.",
    openHere: "Open on this computer",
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
    preflightChecking: "Checking whether the update will pass…",
    preflightOk: "A trial merge passed: the update will go through.",
    preflightStop: "A trial merge stops on files changed both here and in Fractera: {files}. The update would be refused; the node is untouched.",
    preflightRefused: "The update check is put off: {reason}. The node is untouched.",
    preflightUnknown: "Could not check in advance whether the update will pass.",
    stages: { check: "check", fetch: "taking the fork", preflight: "trial merge", room: "room on the disk", backup: "backup", local: "local changes", merge: "merge", registry: "registry", migrate: "migrations", deps: "dependencies", guards: "build guards", elements: "elements", core: "core build", verify: "check after the build", after: "after the check", skills: "skills base", cleanup: "removing the copies", recover: "the return after a cut" },
  },
  ru: {
    forkBehind: "В оригинале Fractera {n} новых изменений, которых пока нет в вашем форке. Нажмите «Синхронизировать форк», на GitHub — «Sync fork», затем здесь «Проверить снова». Всё продолжает работать как есть.",
    sync: "Синхронизировать форк",
    nodeBehind: "Форк синхронизирован: {n} изменений ждут этот узел. «Обновить сборку ядра» заберёт их из форка, поставит элементы на новые версии и пересоберёт ядро — около 10–15 минут; пока собирается ядро, страницы не отвечают.",
    rebuild: "Обновить сборку ядра",
    rebuildWaitSync: "Сначала синхронизируйте форк, затем «Проверить снова»",
    rebuildNothing: "Забирать нечего: узел на версии своего форка",
    check: "Проверить снова",
    checking: "Проверяю…",
    checkHere: "Проверить форк и обновить узел можно только на этом компьютере — здесь пульт работает только на чтение.",
    openHere: "Открыть на этом компьютере",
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
    preflightChecking: "Проверяю, пройдёт ли обновление…",
    preflightOk: "Пробное слияние прошло: обновление пройдёт.",
    preflightStop: "Пробное слияние останавливается на файлах, изменённых и здесь, и в Fractera: {files}. Обновление было бы отклонено; узел не тронут.",
    preflightRefused: "Проверка обновления отложена: {reason}. Узел не тронут.",
    preflightUnknown: "Заранее проверить, пройдёт ли обновление, не удалось.",
    stages: { check: "проверка", fetch: "забираю форк", preflight: "пробное слияние", room: "место на диске", backup: "копия несохранённого", local: "разбор несохранённого", merge: "слияние", registry: "реестр", migrate: "переходы версии", deps: "зависимости", guards: "сторожа сборки", elements: "элементы", core: "сборка ядра", verify: "проверка после сборки", after: "после проверки", skills: "база навыков", cleanup: "уборка копий", recover: "возврат после обрыва" },
  },
}

export function originNoticeWords(lang: string): OriginNoticeWords {
  return lang === "ru" ? DICT.ru : DICT.en
}
