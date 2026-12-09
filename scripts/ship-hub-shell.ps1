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

# GitHub Pages is case-sensitive; wrong casing 404s. Patch twin 404.html after export.
Write-Host "patch 404 case aliases…"
$four = Join-Path $hub "404.html"
if (Test-Path $four) {
  $html = [System.IO.File]::ReadAllText($four)
  $marker = 'map={"/hsi-watch"'
  if ($html -notlike "*$marker*") {
    $script = '<script>(function(){try{var map={"/hsi-watch":"/HSI-watch/","/hsi-watch/":"/HSI-watch/","/HEX-watch":"/hex-watch/","/HEX-watch/":"/hex-watch/","/Tip-wallet":"/tip-wallet/","/Tip-wallet/":"/tip-wallet/"};var p=location.pathname;if(map[p])location.replace(map[p]);}catch(e){}})();</script>'
    if ($html -notmatch '<head>') { throw "404.html missing <head>" }
    $html = $html.Replace('<head>', '<head>' + $script)
    [System.IO.File]::WriteAllText($four, $html, [System.Text.UTF8Encoding]::new($false))
  }
}

Write-Host "verify…"
node .\scripts\verify-hub-cohesion.mjs

Write-Host "ship:local done — disk only, no push"
