$ErrorActionPreference = "SilentlyContinue"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

function Test-Endpoint($name, $url, $method = "GET", $body = $null) {
  try {
    $params = @{ Uri = $url; Method = $method; UseBasicParsing = $true; TimeoutSec = 3 }
    if ($body) {
      $params.ContentType = "application/json"
      $params.Headers = @{ Accept = "application/json, text/event-stream" }
      $params.Body = $body
    }
    $r = Invoke-WebRequest @params
    Write-Host ("[OK]   {0,-22} {1} (HTTP {2})" -f $name, $url, $r.StatusCode) -ForegroundColor Green
  } catch {
    $code = $_.Exception.Response.StatusCode.value__
    if ($code -and $code -lt 500) {
      Write-Host ("[OK]   {0,-22} {1} (HTTP {2})" -f $name, $url, $code) -ForegroundColor Green
    } else {
      Write-Host ("[DOWN] {0,-22} {1}" -f $name, $url) -ForegroundColor Red
    }
  }
}

Write-Host "=== Content Factory Service Status ===" -ForegroundColor Cyan
Test-Endpoint "OpenShorts UI" "http://localhost:5175/"
Test-Endpoint "OpenShorts MCP" "http://localhost:8000/mcp" "POST" '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
Test-Endpoint "Postiz UI" "http://localhost:4007/"
Test-Endpoint "Temporal UI" "http://localhost:8080/"

Write-Host ""
Write-Host "=== Stream Clipping Readiness ===" -ForegroundColor Cyan
$wlPath = Join-Path $ProjectRoot "config\watchlist.json"
if (Test-Path $wlPath) {
  $wl = Get-Content -Raw $wlPath | ConvertFrom-Json
  $enabled = @($wl.channels | Where-Object { $_.enabled -eq $true }).Count
  $total = @($wl.channels).Count
  Write-Host ("[OK]   {0,-22} {1} enabled / {2} total in config/watchlist.json" -f "Stream Watchlist", $enabled, $total) -ForegroundColor Green
}

$envPath = Join-Path $ProjectRoot "config\.env"
$hasTwitch = $false
if ($env:TWITCH_CLIENT_ID -and $env:TWITCH_CLIENT_SECRET) { $hasTwitch = $true }
elseif (Test-Path $envPath) {
  $envRaw = Get-Content -Raw $envPath
  if ($envRaw -match "(?m)^TWITCH_CLIENT_ID=.+" -and $envRaw -match "(?m)^TWITCH_CLIENT_SECRET=.+") { $hasTwitch = $true }
}
if ($hasTwitch) {
  Write-Host ("[OK]   {0,-22} Configured (Twitch clips & VOD scout ready)" -f "Twitch API Keys") -ForegroundColor Green
} else {
  Write-Host ("[INFO] {0,-22} Not set yet (optional: copy config/.env.example -> config/.env)" -f "Twitch API Keys") -ForegroundColor Yellow
}

$clipperRepo = Join-Path $ProjectRoot "services\lxgic-clipper\scripts\clipper-agent.sh"
$clipperImg = docker images -q content-factory-live-clipper 2>$null
if ((Test-Path $clipperRepo) -and $clipperImg) {
  Write-Host ("[OK]   {0,-22} Repo cloned + Docker image built (ready)" -f "Live Auto-Clipper") -ForegroundColor Green
} elseif (Test-Path $clipperRepo) {
  Write-Host ("[INFO] {0,-22} Repo cloned (Docker image auto-builds on first run)" -f "Live Auto-Clipper") -ForegroundColor Yellow
} else {
  Write-Host ("[DOWN] {0,-22} Missing services/lxgic-clipper" -f "Live Auto-Clipper") -ForegroundColor Red
}

Write-Host ""
Write-Host "=== Registered MCP Servers ===" -ForegroundColor Cyan
$agCfg = "C:\Users\gorla\.gemini\config\mcp_config.json"
if (Test-Path $agCfg) {
  $servers = ((Get-Content -Raw $agCfg | ConvertFrom-Json).mcpServers | Get-Member -MemberType NoteProperty).Name -join ", "
  Write-Host "Antigravity: $servers"
}
$codexList = codex mcp list 2>$null
if ($codexList) {
  $names = ($codexList | Select-String "^(openshorts|postiz|rea)\s" | ForEach-Object { ($_ -split "\s+")[0] }) -join ", "
  Write-Host "Codex:       $names"
}
