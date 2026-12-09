#!/bin/bash
# 940: the core build on Roma's press — the bot's name/username record and «Отменить» on cards go live here; detached (spawn-free), so
# the build that stops the main agent never kills itself (core-build-return).
cd /Users/romanbolshiyanov/web4-node-starter-kit || exit 1
node scripts/spawn-free.mjs scripts/serve.mjs rebuild && echo "===CORE_BUILD_STARTED=== $(git rev-parse --short HEAD) — the main agent comes back by itself in 10–20 minutes"
