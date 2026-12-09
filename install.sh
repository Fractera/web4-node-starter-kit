#!/bin/sh
# THE SILENT BASE OF A FRACTERA NODE (node step 934-E1) — the one command the Desktop agent runs after `git clone <fork> .`
# (fractera-launch.md): `sh install.sh`. No questions and nothing to read for the person: Node 22 into the person's own folder when the
# computer has none (no admin), an old node on this computer found first (`scripts/old-node.mjs`), then `node scripts/launch.mjs --base`
# — the packages, Claude Code CLI, Bun and the Telegram plugin by their own scripts, under the same marks as `npm run launch`, so the full
# launch later skips them. Every stage skips what is done: a cut-off run is simply run again.
# 934-W1 (the Windows pass, 2026-12-09, defect J): the base runs DETACHED (`scripts/install-base.mjs --detach`) — stopping the agent never
# stops it; the agent hears only that it started, the person follows it in the install window, which says a failure in words.
# Markers for the agent: ===BASE_STARTED=== (or ===BASE_RUNNING=== / ===BASE_DONE===) · ===NODE_EXISTS=== <folder> (exit 3) ·
# ===BASE_FAILED=== <stage> (exit 1) · ===CLOUD_REFUSED===.
# Windows: install.ps1, the same stages.
set -u
# 934-E2 (Roma, Telegram 4812): `--rehearsal` — the same window and the same bot, nothing installed: the stages pass by the clock.
REHEARSAL=0
[ "${1:-}" = "--rehearsal" ] && REHEARSAL=1
cd "$(dirname "$0")" || exit 1
ROOT=$(pwd)
mkdir -p logs
LOG="$ROOT/logs/install-base.log"
NODE_MAJOR=22
NODE_HOME="$HOME/.fractera/node"
fail() { echo "===BASE_FAILED=== $1"; echo "Подробности: $LOG"; exit 1; }

# 369: never in a Claude Code cloud session — that machine disappears with the session (code.claude.com/docs/en/env-vars).
if [ "${CLAUDE_CODE_REMOTE:-}" = "true" ]; then
  echo 'Fractera нельзя установить в облачной сессии Claude Code: эта машина временная. Узел ставится только на ваш компьютер.'
  echo '===CLOUD_REFUSED=== cloud session (CLAUDE_CODE_REMOTE=true)'
  exit 1
fi
echo "### $(date -u +%Y-%m-%dT%H:%M:%SZ) install.sh begins" >> "$LOG"

# 1. Node 22 — the computer's own when it is new enough, else the official archive of nodejs.org (its SHA-256 checked) in ~/.fractera/node.
echo '1/3 Node.js'
node_ok() {
  command -v node >/dev/null 2>&1 || return 1
  v=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null) || return 1
  [ "${v:-0}" -ge "$NODE_MAJOR" ]
}
if [ -x "$NODE_HOME/bin/node" ]; then PATH="$NODE_HOME/bin:$PATH"; export PATH; fi
if ! node_ok; then
  case "$(uname -s)" in Darwin) plat=darwin ;; Linux) plat=linux ;; *) fail unsupported-os ;; esac
  case "$(uname -m)" in arm64|aarch64) arch=arm64 ;; x86_64|amd64) arch=x64 ;; *) fail unsupported-cpu ;; esac
  base="https://nodejs.org/dist/latest-v$NODE_MAJOR.x"
  line=$(curl -fsSL "$base/SHASUMS256.txt" | grep " node-v$NODE_MAJOR\.[0-9.]*-$plat-$arch\.tar\.gz\$" | head -n 1)
  [ -n "$line" ] || fail node-download
  sum=${line%% *}
  file=${line##* }
  tmp=$(mktemp -d) || fail node-download
  curl -fsSL "$base/$file" -o "$tmp/$file" || fail node-download
  if command -v shasum >/dev/null 2>&1; then got=$(shasum -a 256 "$tmp/$file"); else got=$(sha256sum "$tmp/$file"); fi
  [ "${got%% *}" = "$sum" ] || fail node-checksum
  tar -xzf "$tmp/$file" -C "$tmp" || fail node-unpack
  mkdir -p "$HOME/.fractera" && rm -rf "$NODE_HOME" && mv "$tmp/${file%.tar.gz}" "$NODE_HOME" || fail node-unpack
  rm -rf "$tmp"
  PATH="$NODE_HOME/bin:$PATH"; export PATH
  node_ok || fail node
  echo "Node $(node -v) → $NODE_HOME" >> "$LOG"
fi
# Global packages (pm2) land in npm's own prefix; the Claude Code CLI's native installer — in ~/.local/bin. Both on PATH for what follows.
gbin="$(npm prefix -g 2>/dev/null)/bin"
[ -d "$gbin" ] && PATH="$gbin:$PATH"
PATH="$HOME/.local/bin:$PATH"; export PATH

if [ "$REHEARSAL" = 1 ]; then
  FRACTERA_REHEARSAL=1 node scripts/spawn-free.mjs scripts/install-window.mjs >> "$LOG" 2>&1
  echo 'Открылось окошко в браузере — это репетиция установки: ничего не ставится, бот настоящий.'
  echo '===REHEARSAL_WINDOW==='
  exit 0
fi

# 934-E2: the window «Твой бот» opens now, before the packages — the person makes the bot with BotFather while the base installs.
# One window per folder: a second start only brings the browser back to it. Until its page exists (its words wait for Roma) — none.
if [ -f scripts/install-window/page.html ]; then node scripts/spawn-free.mjs scripts/install-window.mjs >> "$LOG" 2>&1; fi

# 2. An old node on this computer — before anything is installed (934-E0). The choice is the person's, in the install window.
echo '2/3 старый узел на этом компьютере'
old=$(node scripts/old-node.mjs --json 2>>"$LOG" | node -e 'let s="";process.stdin.on("data",(d)=>{s+=d}).on("end",()=>{try{const n=JSON.parse(s).nodes[0];if(n)process.stdout.write(n.folder)}catch{}})')
if [ -n "$old" ]; then
  echo "На этом компьютере уже есть узел Fractera: $old"
  echo "===NODE_EXISTS=== $old"
  exit 3
fi

# 3. The packages (check-local, npm install with Claude Code CLI, Bun, the Telegram plugin) — `launch.mjs --base`, its marks shared, run
# by scripts/install-base.mjs on its own: it writes this log in UTF-8 and its state in logs/install-base.json for the window.
echo '3/3 пакеты, Claude Code CLI и Telegram агентов (2–5 минут) — идут сами, ход виден в окне установки'
node scripts/install-base.mjs --detach || fail base-start
