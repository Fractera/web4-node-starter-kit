// @local — the one atomic write of a .env file (910-8; the fractera.ai report of 2026-12-05, Telegram 3802): the core's `.env.local` was
// found 0644 on a server right after an element's birth — `lib/env-file.ts` wrote a temporary file under the process umask (0644) and
// renamed it over the old one, so every walled element (a bought third-party starter too) could read DATA_SECRET until the node's next
// start chmod-ed it back. The write now keeps the file's own mode; a NEW env file of the core's own folder is born 0600. An element's
// env keeps its mode too: behind the wall it is read through its folder's ACL, and 0600 of the node's user would lock the element out.
const fs = require('node:fs')
const path = require('node:path')

function writeEnvAtomic(file, text, { coreDir = process.cwd() } = {}) {
  let mode = null
  try { mode = fs.statSync(file).mode & 0o777 } catch { /* a new file */ }
  if (mode === null && path.resolve(path.dirname(file)) === path.resolve(coreDir)) mode = 0o600
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
  fs.writeFileSync(tmp, text, mode === null ? 'utf8' : { encoding: 'utf8', mode })
  if (mode !== null) try { fs.chmodSync(tmp, mode) } catch { /* Windows keeps no POSIX modes */ }
  fs.renameSync(tmp, file)
}

module.exports = { writeEnvAtomic }
