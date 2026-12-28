// HOW LONG A TEXT AN AGENT'S INPUT TAKES, AND WHAT IS SAID OF A LONGER ONE (BACKLOG 980, 2026-12-16; core step 1032). The wake door cut
// every text at 8,000 letters and said nothing: `npm run task` answered TASK_OK for 17,164 letters, and only the element's agent noticed
// that its task ended in the middle of a sentence. The two other ways into the same input, the terminal's paste window (`PASTE_LIMIT`) and
// the task of a link (`TASK_LIMIT` of the bridge), take 20,000. One number for all three; a longer text is refused whole, never cut.
'use strict'

const LIMIT = 20_000

/** @param {unknown} text @returns {{ letters: number, limit: number, reason: string } | null} null: the text goes whole */
function tooLong(text) {
  const letters = typeof text === 'string' ? text.length : 0
  if (letters <= LIMIT) return null
  return { letters, limit: LIMIT, reason: `the text is ${letters} letters, an agent's input takes ${LIMIT}: nothing was sent and nothing was cut. Shorten it, or send the next part when this one is done` }
}

module.exports = { LIMIT, tooLong }
