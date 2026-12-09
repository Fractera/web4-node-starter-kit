#!/bin/bash
# 940 (Roma 133): the core build with the bot's rows redrawn — detached (spawn-free), on Roma's press.
cd /Users/romanbolshiyanov/web4-node-starter-kit || exit 1
node scripts/spawn-free.mjs scripts/serve.mjs rebuild && echo "===CORE_BUILD_STARTED=== $(git rev-parse --short HEAD) — the main agent comes back by itself in 10–20 minutes"
