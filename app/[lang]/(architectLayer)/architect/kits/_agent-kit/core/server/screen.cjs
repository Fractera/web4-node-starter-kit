// ЧТО СТОИТ НА ЭКРАНЕ ТЕРМИНАЛА — по потоку, который напечатала сессия (вынесено из `bridge.cjs`, шаг 829, чтобы проверяться отдельно).
//
// Признаки — из строк самой программы `claude.exe` (2026-10-07): у диалога разрешения вопрос «Do you want to …» и вариант «No, and tell
// Claude what to do differently»; «Yes, and don't ask again for» — у большинства; у вопроса доверия папке — «Is this a project you
// created or one you trust?» и «Yes, I trust this folder» (с 2026-11-22 ещё «Is this a directory …» и «Yes, add it», с 2026-12-26 «Trust this folder?»); у прочих диалогов Claude Code — «Enter to confirm · Esc to cancel».
// 🛑 Ink рисует пробелы сдвигом курсора (`ESC[nC`): он заменяется пробелом до снятия управляющих последовательностей.
//
// 🔒 829 (✗ 2026-11-21 16:25–16:27, элемент j58fl: первое «Привет как дела» в бот нового элемента до агента не дошло): поток хранит всё
// напечатанное, а Claude Code без дела печатает мало — после того как узел ответил на вопрос доверия папке, слова диалога 120 с стояли
// в последних 4000 знаках, «вопрос на экране» отвечал «да», и вставка сдалась. Claude Code сам записывает доверие (`.claude.json`,
// `projects[<папка>].hasTrustDialogAccepted`): записано — диалога на экране быть не может, и поток читается только с той минуты, когда
// на него ответили (`trustEnterAt` — Enter узла; ответил человек сам — первое чтение, которое увидело запись).

const plainScreen = (raw) => String(raw)
  .replace(/\x1b\[\d*C/g, ' ')
  .replace(/\x1b\[[0-9;?]*[ -\/]*[@-~]/g, '')
  .replace(/\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, '')
  .replace(/\x1b[()][0-9A-Za-z]/g, '')
  .replace(/\s+/g, ' ')

/** 547: стоит ли на экране вопрос доверия папке Claude Code («Is this a project you created or one you trust?»). */
function trustOnScreen(stream) {
  const tail = plainScreen(String(stream).slice(-4000)).replace(/\s+/g, '')
  // ✗ 2026-11-22 08:55–09:01 (sgnou, two tasks never started): Claude Code now asks «This session hasn't worked here before. Is this a
  // DIRECTORY you created or one you trust?» with «No, exit» first and «Yes, add it» — the old words only were known, `npm run trust`
  // answered «no question on its screen» and the agent stood. Both wordings; the answer is the same (↓ to «Yes», Enter).
  // ✗ 2026-12-26 (Claude Code 2.1.358, asked by `npm run test:claude-words`): the folder's question is «Trust this folder?» now, «No, exit»
  // first; the added folder's kept its words. The third wording: the same command asks the installed version before every core build.
  return /(?:Isthisa(?:project|directory|folder)youcreatedoroneyoutrust|trustthisfolder)\?/i.test(tail) && /Yes,(?:Itrustthisfolder|addit)/i.test(tail)
}

/** Висит ли на хвосте экрана вопрос-разрешение Claude Code. */
// ✗ 2026-12-05 (aifa.dev's main agent, Roma's Telegram 3949): behind the wall the screen comes WITHOUT spaces («Entertoconfirm») — every
// question is matched with the spaces taken out, as the folder-trust question already was (547).
function promptOnScreen(stream) {
  const tail = plainScreen(String(stream).slice(-4000)).replace(/\s+/g, '')
  return /Doyouwantto/.test(tail) && /(tellClaudewhattododifferently|Yes,anddon'taskagain|1\.?Yes)/.test(tail)
}

/**
 * 636-7: стоит ли на экране ЛЮБОЙ вопрос — разрешение, доверие папке или диалог самого Claude Code с вариантами («Enter to confirm ·
 * Esc to cancel»). ✗ 2026-11-03 19:18: вставка узла ушла в диалог «Teach auto mode…», Enter выбрал «Yes», слова пропали.
 */
function questionOnScreen(stream) {
  if (promptOnScreen(stream) || trustOnScreen(stream)) return true
  const tail = plainScreen(String(stream).slice(-3000)).replace(/\s+/g, '')
  // 944-7 (measured 2026-12-10): Claude Code 2.1.339+ writes «enter to confirm · esc to exit» in lower case — the question was not seen,
  // and a line of the node would go INTO it, where the cursor stands on «Exit Claude Code»
  return /entertoconfirm/i.test(tail) && /escto(cancel|exit|goback)/i.test(tail)
}

/**
 * 850-3: a turn runs — Claude Code's spinner line says «esc to interrupt» in the last frame. The caller adds «printed within seconds»: the
 * raw stream still holds the last spinner frame for a while after the turn ends.
 */
function turnOnScreen(stream) {
  return /esctointerrupt/i.test(plainScreen(String(stream).slice(-1500)).replace(/\s+/g, ''))
}
/** The words of the question on the screen, one short line — for the main agent, never a guess. The spaces may be gone (Ink's cursor moves, the wall). */
const ASKED = [/Do\s*you\s*want\s*to[^?]{0,160}\?/i, /Trust\s*this\s*folder\s*\?/i, /Is\s*this\s*a\s*(?:project|directory|folder)\s*you\s*created\s*or\s*one\s*you\s*trust\s*\?/i, /[^.?!]{0,120}Enter\s*to\s*confirm/i]
function questionLine(stream) {
  const tail = plainScreen(String(stream).slice(-3000))
  for (const words of ASKED) { const m = words.exec(tail); if (m) return m[0].trim() }
  return tail.slice(-160).trim()
}

/**
 * 898-2: Claude Code's own words about the account on the screen's tail — «Not logged in · Please run /login», its «Select login method»
 * (none), «OAuth session expired … could not be refreshed», «Failed to authenticate» (inactive). The words of Claude Code 2.1.334, measured
 * in a scratch home (898-1). Null — the screen says nothing of the account.
 */
function loginOnScreen(stream) {
  const tail = plainScreen(String(stream).slice(-3000)).replace(/\s+/g, '')
  if (/OAuthsessionexpired|couldnotberefreshed|Failedtoauthenticate/i.test(tail)) return 'inactive'
  if (/Notloggedin|Pleaserun\/login|Selectloginmethod/i.test(tail)) return 'none'
  return null
}

/** How much the session has printed — `seen` keeps moving after the 256 KB buffer is full (728). */
const seenOf = (s) => (typeof s.seen === 'number' ? s.seen : String(s.buffer).length)

/**
 * 829: the stream a question is looked for in. While the trust dialog's words are in the tail and `trusted()` (Claude Code's own record
 * of the folder) says yes, the cut is fixed once: the node's Enter on the dialog (`s.trustEnterAt`), else this very read. After it only
 * what was printed since counts. `trusted()` is asked only while the dialog's words are in the tail and no cut is fixed.
 */
function liveStream(s, trusted) {
  const buffer = String(s.buffer ?? '')
  if (typeof s.trustCut !== 'number' && trustOnScreen(buffer) && trusted() === true) {
    s.trustCut = typeof s.trustEnterAt === 'number' && s.trustEnterAt <= seenOf(s) ? s.trustEnterAt : seenOf(s)
  }
  if (typeof s.trustCut !== 'number') return buffer
  const after = seenOf(s) - s.trustCut
  return after <= 0 ? '' : buffer.slice(-Math.min(after, buffer.length))
}

module.exports = { plainScreen, trustOnScreen, promptOnScreen, questionOnScreen, turnOnScreen, questionLine, loginOnScreen, liveStream, seenOf }
