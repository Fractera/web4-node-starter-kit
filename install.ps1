# THE SILENT BASE OF A FRACTERA NODE ON WINDOWS (node step 934-E1) — the same stages as install.sh, run by the Desktop agent after
# `git clone <fork> .`: `powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1`. No questions: Node 22 from nodejs.org's official
# zip (its SHA-256 checked) into %USERPROFILE%\.fractera\node when the computer has none (no admin), an old node found first
# (scripts/old-node.mjs), then `node scripts/launch.mjs --base`. Markers: ===BASE_DONE=== · ===NODE_EXISTS=== <folder> (exit 3) ·
# ===BASE_FAILED=== <stage> (exit 1) · ===CLOUD_REFUSED===.
# ⚠ WRITTEN, NOT PROVEN (2026-12-08): no Windows machine at hand; the macOS twin is proven on a clean home. Never `irm … | iex` here —
# Windows Defender took that form for a trojan (scripts/ensure-claude.mjs, measured 2026-10-02).
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$Root = (Get-Location).Path
New-Item -ItemType Directory -Force -Path (Join-Path $Root 'logs') | Out-Null
$Log = Join-Path $Root 'logs\install-base.log'
$NodeMajor = 22
$NodeHome = Join-Path $env:USERPROFILE '.fractera\node'
function Fail($stage) { Write-Output "===BASE_FAILED=== $stage"; Write-Output "Подробности: $Log"; exit 1 }

if ($env:CLAUDE_CODE_REMOTE -eq 'true') {
  Write-Output 'Fractera нельзя установить в облачной сессии Claude Code: эта машина временная. Узел ставится только на ваш компьютер.'
  Write-Output '===CLOUD_REFUSED=== cloud session (CLAUDE_CODE_REMOTE=true)'
  exit 1
}
Add-Content -Path $Log -Value "### $((Get-Date).ToUniversalTime().ToString('s'))Z install.ps1 begins"

Write-Output '1/3 Node.js'
function NodeOk {
  $n = Get-Command node -ErrorAction SilentlyContinue
  if (-not $n) { return $false }
  try { return [int](& node -p 'process.versions.node.split(".")[0]') -ge $NodeMajor } catch { return $false }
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
  Add-Content -Path $Log -Value "Node $(& node -v) -> $NodeHome"
}
# Global packages (pm2, the Claude Code CLI on Windows) land in npm's prefix — on PATH for what follows.
try { $g = (& npm.cmd prefix -g).Trim(); if ($g) { $env:Path = "$g;$env:Path" } } catch { }

Write-Output '2/3 старый узел на этом компьютере'
$old = $null
try { $found = (& node scripts/old-node.mjs --json 2>> $Log) | Out-String | ConvertFrom-Json; if ($found.nodes.Count -gt 0) { $old = $found.nodes[0].folder } } catch { }
if ($old) {
  Write-Output "На этом компьютере уже есть узел Fractera: $old"
  Write-Output "===NODE_EXISTS=== $old"
  exit 3
}

Write-Output '3/3 пакеты, Claude Code CLI и Telegram агентов (2–5 минут)'
& node scripts/launch.mjs --base *>> $Log
if ($LASTEXITCODE -ne 0) {
  $stage = (Select-String -Path $Log -Pattern '===LAUNCH_FAILED=== (.+)$' | Select-Object -Last 1).Matches.Groups[1].Value
  if (-not $stage) { $stage = 'base' }
  Fail $stage
}
Write-Output '===BASE_DONE==='
