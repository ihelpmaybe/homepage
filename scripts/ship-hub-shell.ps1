# Local hub shell ship — build + export + selective twin sync. NO PUSH.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root "out"
$hub = Join-Path (Split-Path -Parent $root) "ihelpmaybe.github.io"

Set-Location $root
Write-Host "export hub-nav…"
node --experimental-strip-types .\scripts\export-hub-nav.mts
Write-Host "build…"
npm run build
if ($LASTEXITCODE -ne 0) { throw "npm run build failed ($LASTEXITCODE)" }
if (-not (Test-Path $out)) { throw "missing out/" }
if (-not (Test-Path $hub)) { throw "missing twin $hub" }

Write-Host "copy Next export shell → twin…"
Copy-Item "$out\*" $hub -Recurse -Force

Write-Host "mirror kit (chrome/footer/hub-nav)…"
node .\scripts\mirror-hub-kit.mjs

Write-Host "verify…"
node .\scripts\verify-hub-cohesion.mjs

Write-Host "ship:local done — disk only, no push"
