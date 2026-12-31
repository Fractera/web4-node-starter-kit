#!/usr/bin/env bash
# THE NODE IS INSTALLED ON ITS SERVER FROM ITS OWN COPY (node step 737-4). Run as the node's user, detached, after the first copy; every
# stage skips what is already done, so a cut-off run continues where it stopped.
# 🔒 NOT `npm run launch`: launch is for a FRESH clone (it would ask about memory and run `fresh-project.mjs`, which strips a starter's
# history — the moved node's mark `logs/fresh-project.json` travels and keeps it safe anyway). A moved node only needs its packages, its
# builds and its elements for THIS system.
set -u
cd "$(dirname "$0")/../.." || exit 1
NODE_DIR="$(pwd)"
mkdir -p logs/dedicated-server
export PROGRESS="$NODE_DIR/logs/dedicated-server/install.progress.jsonl" LOG="$NODE_DIR/logs/dedicated-server/install.log"
# 806-5: the checklist is about THIS run — its progress starts empty (every stage still skips what an earlier run finished)
: > "$PROGRESS"
. "$NODE_DIR/scripts/dedicated-server/stages.sh"
# 811-4b: the node's git shim first — inside a walled element's folder git runs as that element (scripts/dedicated-server/node-git.sh)
export PATH="/usr/local/lib/fractera/node-bin:$HOME/.local/bin:$PATH" NODE_ENV=
echo "### $(date -u +%Y-%m-%dT%H:%M:%SZ) — the install of this run begins" >> "$LOG"
emit install running

# No quick tunnel on the server: its public face is nginx (the IP, then the domain). Since 741-4 the place record decides (`tunnelAllowed`,
# `lib/hosting/place.mjs`); this mark stays for servers launched before 741 until their first start writes the record.
stage marks 'printf "{\n  \"url\": null,\n  \"unpublished\": true,\n  \"reason\": \"dedicated-server\"\n}\n" > logs/tunnel.json'
# 741-2: the act that makes a server says so — the node's record of where it lives (`lib/hosting/place.mjs`), before anything starts.
stage place 'node scripts/place-record.mjs --server'
# 743-3: the transitions of this version from the ledger (`lib/migrations/`) — the machine's local git identity for the main agent's own
# commits (743-1) among them; the same ledger reaches a server installed earlier through its update.
stage migrate 'node scripts/migrate.mjs --by install'
# preinstall: check-local, ensure-env, ensure-claude (the official installer → ~/.local/bin/claude), ensure-cloudflared;
# postinstall: ensure-pty (node-pty builds with build-essential + python3), ensure-eyes (Chromium; its system libraries come next).
stage deps 'lock=$(sha256sum package-lock.json | cut -c1-16); if [ ! -d node_modules ] || [ "$(cat logs/dedicated-server/deps.sha 2>/dev/null)" != "$lock" ]; then npm ci --no-audit --no-fund && echo "$lock" > logs/dedicated-server/deps.sha; fi'
# 825-8 (the owner, 2026-11-21: «как правильно сделать bootstrap чтобы при установке поднялся Telegram»): Bun, the Telegram plugin and its
# dependencies, each verified — FATAL: a server whose agents cannot hear Telegram is not a finished server (scripts/telegram-ready.mjs).
stage telegram 'node scripts/telegram-ready.mjs'
soft_stage eyes 'sudo -n /usr/local/sbin/fractera-root playwright-deps && npm run -s eyes:install'
stage build 'head=$(git rev-parse HEAD); if [ ! -f .next/BUILD_ID ] || [ "$(cat logs/dedicated-server/build.sha 2>/dev/null)" != "$head" ]; then npm run guards:short && npm run build --ignore-scripts && echo "$head" > logs/dedicated-server/build.sha; fi'
# Every element: its packages and its build for Linux, its env file regenerated with this machine's paths (own and foreign keys kept),
# the graph's Python by its own prebuild. Nothing is started here — services:install restarts only what already runs.
stage elements 'npm run services:install'
emit install done
