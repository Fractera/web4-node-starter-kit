# THE SILENT BASE OF A FRACTERA NODE ON WINDOWS (node step 934-E1) — the same stages as install.sh, run by the Desktop agent after
# `git clone <fork> .`: `powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1`. No questions: Node 22 from nodejs.org's official
# zip (its SHA-256 checked) into %USERPROFILE%\.fractera\node when the computer has none (no admin), an old node found first
# (scripts/old-node.mjs), then the base DETACHED (`node scripts/install-base.mjs --detach`). Markers: ===BASE_STARTED=== (or ===BASE_RUNNING===
# / ===BASE_DONE===) · ===NODE_EXISTS=== <folder> (exit 3) · ===BASE_FAILED=== <stage> (exit 1) · ===CLOUD_REFUSED===.
# Never `irm … | iex` here — Windows Defender took that form for a trojan (scripts/ensure-claude.mjs, measured 2026-10-02).
# ✗ The first real run, Windows 11 / PowerShell 5.1, 2026-12-09 (logs/934-windows/): this file had no BOM — 5.1 read its Cyrillic as ANSI
#   and ran not one line (A); 5.1 strips the inner double quotes of a native program's argument — the Node check failed and a second Node
#   was fetched (B); no window before the old-node check and no --rehearsal (C); `*>> $Log` writes UTF-16LE, the window saw no mark (H);
#   the base died with the agent's command (J). The file is UTF-8 WITH BOM, ASCII-safe arguments, no `*>>`: check:ps1 holds it.
$ErrorActionPreference = 'Stop'
# PowerShell 5.1 draws a progress bar for every downloaded block and slows Invoke-WebRequest many times over
$ProgressPreference = 'SilentlyContinue'
# 934-E2 (Roma, Telegram 4812): `--rehearsal` — the same window and the same bot, nothing installed: the stages pass by the clock.
$Rehearsal = $args -contains '--rehearsal'
Set-Location -LiteralPath $PSScriptRoot
$Root = (Get-Location).Path
New-Item -ItemType Directory -Force -Path (Join-Path $Root 'logs') | Out-Null
$Log = Join-Path $Root 'logs\install-base.log'
$NodeMajor = 22
$NodeHome = Join-Path $env:USERPROFILE '.fractera\node'
function Fail($stage) { Write-Output "===BASE_FAILED=== $stage"; Write-Output "Подробности: $Log"; exit 1 }
# every line of this script goes to the log in UTF-8 — the base and the window write and read UTF-8 only
function LogLine($text) { [IO.File]::AppendAllText($Log, "$text`n", (New-Object Text.UTF8Encoding $false)) }

if ($env:CLAUDE_CODE_REMOTE -eq 'true') {
  Write-Output 'Fractera нельзя установить в облачной сессии Claude Code: эта машина временная. Узел ставится только на ваш компьютер.'
  Write-Output '===CLOUD_REFUSED=== cloud session (CLAUDE_CODE_REMOTE=true)'
  exit 1
}
LogLine "### $((Get-Date).ToUniversalTime().ToString('s'))Z install.ps1 begins"

Write-Output '1/3 Node.js'
function NodeOk {
  $n = Get-Command node -ErrorAction SilentlyContinue
  if (-not $n) { return $false }
  # no quotes inside the argument: Windows PowerShell 5.1 strips a native program's inner double quotes (✗ B, 2026-12-09)
  try { return [int](& node -p 'parseInt(process.versions.node)') -ge $NodeMajor } catch { return $false }
}
if (Test-Path (Join-Path $NodeHome 'node.exe')) { $env:Path = "$NodeHome;$env:Path" }
if (-not (NodeOk)) {
  $arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'x64' }
  $base = "https://nodejs.org/dist/latest-v$NodeMajor.x"
  try { $sums = (Invoke-WebRequest -UseBasicParsing -Uri "$base/SHASUMS256.txt").Content } catch { Fail 'node-download' }
  $line = ($sums -split "`n" | Where-Object { $_ -match " node-v$NodeMajor\.[0-9.]+-win-$arch\.zip$" } | Select-Object -First 1)
  if (-not $line) { Fail 'node-download' }
  $sum = ($line -split '\s+')[0]; $file = ($line -split '\s+')[-1].Trim()
  $tmp = Join-Path ([IO.Path]::GetTempPath()) ("fractera-node-" + [guid]::NewGuid().ToString('N'))
  New-Item -ItemType Directory -Force -Path $tmp | Out-Null
  try { Invoke-WebRequest -UseBasicParsing -Uri "$base/$file" -OutFile (Join-Path $tmp $file) } catch { Fail 'node-download' }
  if ((Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $tmp $file)).Hash.ToLower() -ne $sum.ToLower()) { Fail 'node-checksum' }
  try {
    Expand-Archive -LiteralPath (Join-Path $tmp $file) -DestinationPath $tmp -Force
    New-Item -ItemType Directory -Force -Path (Split-Path $NodeHome) | Out-Null
    if (Test-Path $NodeHome) { Remove-Item -Recurse -Force $NodeHome }
    Move-Item -LiteralPath (Join-Path $tmp ($file -replace '\.zip$', '')) -Destination $NodeHome
  } catch { Fail 'node-unpack' }
  Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
  $env:Path = "$NodeHome;$env:Path"
  if (-not (NodeOk)) { Fail 'node' }
  LogLine "Node $(& node -v) -> $NodeHome"
}
# Global packages (pm2, the Claude Code CLI on Windows) land in npm's prefix — on PATH for what follows.
try { $g = (& npm.cmd prefix -g).Trim(); if ($g) { $env:Path = "$g;$env:Path" } } catch { }
# the Claude Code CLI's native installer puts it in ~\.local\bin
$env:Path = "$(Join-Path $env:USERPROFILE '.local\bin');$env:Path"

if ($Rehearsal) {
  $env:FRACTERA_REHEARSAL = '1'
  & node scripts/spawn-free.mjs scripts/install-window.mjs
  Write-Output 'Открылось окошко в браузере — это репетиция установки: ничего не ставится, бот настоящий.'
  Write-Output '===REHEARSAL_WINDOW==='
  exit 0
}

# 934-E2: the window opens now, before the packages — the person makes the bot with BotFather while the base installs. One window per
# folder: a second start only brings the browser back to it.
if (Test-Path 'scripts\install-window\page.html') { & node scripts/spawn-free.mjs scripts/install-window.mjs }

Write-Output '2/3 старый узел на этом компьютере'
$old = $null
# 'Continue' around a native call whose stderr is redirected: under 'Stop' PowerShell 5.1 turns its first stderr line into a terminating
# error, and the catch would hide an old node that is really there
$ErrorActionPreference = 'Continue'
try { $found = (& node scripts/old-node.mjs --json 2> $null) | Out-String | ConvertFrom-Json; if ($found.nodes.Count -gt 0) { $old = $found.nodes[0].folder } } catch { }
$ErrorActionPreference = 'Stop'
if ($old) {
  Write-Output "На этом компьютере уже есть узел Fractera: $old"
  Write-Output "===NODE_EXISTS=== $old"
  exit 3
}

# the packages, Claude Code CLI and the agents' Telegram — scripts/install-base.mjs on its own, detached (✗ J): it writes the log in UTF-8
Write-Output '3/3 пакеты, Claude Code CLI и Telegram агентов (2–5 минут) — идут сами, ход виден в окне установки'
& node scripts/install-base.mjs --detach
if ($LASTEXITCODE -ne 0) { Fail 'base-start' }
