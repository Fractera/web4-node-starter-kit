#!/bin/bash
# 940: Fractera 1.3.34 — the bot's name and username kept with «Новое имя пользователя», a fresh activation link per token, «Отменить» on every card (Roma 113–114, 119/121).
# «Система» in the Pult with the battery (932, 933) and one notice card per repeating kind (933-fix), the GitHub key from Telegram (938),
# the sleeping bot's queue (935/937), Telegram's «Назад» on every Mini App screen (927-929). Templates already out: custom v0.3.285,
# native v0.1.103. Runs on Roma's press only. `--check` runs only part 0.
cd /Users/romanbolshiyanov/web4-node-starter-kit || exit 1
stop() { echo "===RELEASE_STOPPED=== $1"; exit 1; }
FRACTERA=https://github.com/Fractera/web4-node-starter-kit.git
STATE=(':!APP-CONFIG/app-config.json' ':!WEB4-ITEMS-REGISTRY/web4-items.json')
at() { git ls-remote "$1" "$2" | cut -f1; }
# 0. nothing is published before every check that needs no network write has passed
git diff --quiet HEAD -- . "${STATE[@]}" || stop "the core has uncommitted code"
[ "$(git rev-parse --abbrev-ref HEAD)" = main ] || stop "the core is not on main"
[ "$(git config core.hooksPath)" = .githooks ] || stop "the pre-push hook is off (git config core.hooksPath .githooks)"
node scripts/pre-push.test.mjs > /dev/null 2>&1 || stop "scripts/pre-push.test.mjs is red"
node scripts/check-release.mjs > /dev/null 2>&1 || stop "RELEASE.json is not readable for a person (npm run check:release)"
git fetch -q "$FRACTERA" main && git merge-base --is-ancestor FETCH_HEAD HEAD || stop "Fractera main is not behind this core"
FORK_MAIN=$(at origin refs/heads/main)
[ -n "$FORK_MAIN" ] || stop "the fork does not answer"
git merge-base --is-ancestor "$FORK_MAIN" HEAD || stop "the fork's main has commits this core does not have: $FORK_MAIN"
VERSION=$(node -p "require('./RELEASE.json').version")
[ "$VERSION" = 1.3.34 ] || stop "RELEASE.json is not 1.3.34"
[ "$(node -p "require('./WEB4-ITEMS-REGISTRY/item-template.json').version")" = v0.3.285 ] || stop "the custom pin is not v0.3.285"
[ "$(node -p "require('./WEB4-ITEMS-REGISTRY/native-template.json').version")" = v0.1.103 ] || stop "the native pin is not v0.1.103"
# every pin of the COMMITTED registry exists on GitHub — a server reads exactly these
MISSING=$(git show HEAD:WEB4-ITEMS-REGISTRY/web4-items.json | node -e "const r=JSON.parse(require('fs').readFileSync(0,'utf8'));for(const s of r.services)if(s.repo&&s.version)console.log(s.repo+' '+s.version)" | while read -r repo tag; do [ -n "$(at "$repo" "refs/tags/$tag")" ] || echo "$repo@$tag"; done)
[ -z "$MISSING" ] || stop "pins not on GitHub: $MISSING"
BUILT=$(curl -s -m 10 http://localhost:24680/api/health | node -e "process.stdout.write(String(JSON.parse(require('fs').readFileSync(0,'utf8')).commit||''))")
[ -n "$BUILT" ] && git cat-file -e "$BUILT^{commit}" 2>/dev/null || stop "the core does not name its build in /api/health ($BUILT)"
CODE=$(git diff --name-only "$BUILT" HEAD -- app lib components proxy proxy.ts next.config.ts server.js package.json | grep -v -e '\.md$' -e '^lib/parts/PARTS\.json$')
[ -z "$CODE" ] || stop "the code differs from the build running here ($BUILT): $(echo $CODE) — build the core first"
CHECKED=$(git rev-parse HEAD)   # 921-2: the commit the checks saw; a commit made during the run stops the push
[ "${1:-}" = "--check" ] && { echo "===RELEASE_CHECK_OK=== Fractera $VERSION, core $(git rev-parse --short=8 HEAD), built here ${BUILT:0:8}, the fork's main ${FORK_MAIN:0:8}, Fractera $(git rev-parse --short=8 FETCH_HEAD): nothing was written"; exit 0; }
# 6. the servers run the same guards: the core's prebuild on this very commit before anything goes out
npm run -s prebuild > logs/940-release-1334-prebuild.log 2>&1 || stop "the core's prebuild is red: logs/940-release-1334-prebuild.log"
git diff --quiet HEAD -- . "${STATE[@]}" || stop "the prebuild changed files of the core"
REL=$(git rev-parse HEAD)
[ "$REL" = "$CHECKED" ] || stop "the core moved during the release (${CHECKED:0:8} → ${REL:0:8}): nothing pushed — run it again"
# 7. one commit, in this order: the workbench, Fractera, the fork's main
git push -q origin "$REL:refs/heads/workbench" || stop "the push to the workbench"
git push -q "$FRACTERA" "$REL:refs/heads/main" || stop "the push to Fractera"
git push -q origin "$REL:refs/heads/main" || stop "the push to the fork's main (Fractera has the release; run this script again)"
[ "$(at "$FRACTERA" refs/heads/main)" = "$REL" ] || stop "Fractera main is not ${REL:0:8}"
[ "$(at origin refs/heads/main)" = "$REL" ] || stop "the fork's main is not ${REL:0:8}"
echo "===RELEASE_DONE=== Fractera $VERSION · Fractera main = the fork's main = ${REL:0:8} · templates custom v0.3.285, native v0.1.103"
