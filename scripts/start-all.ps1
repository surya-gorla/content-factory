param(
  [switch]$OpenShortsOnly,
  [switch]$PostizOnly
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

if (-not $PostizOnly) {
  Write-Host "==> Starting OpenShorts (localhost:5175 / MCP localhost:8000/mcp)..." -ForegroundColor Cyan
  docker compose -f "$root\services\openshorts\docker-compose.yml" up -d
}

if (-not $OpenShortsOnly) {
  Write-Host "==> Starting Postiz (localhost:4007 / MCP localhost:4007/mcp)..." -ForegroundColor Cyan
  Write-Host "    (First launch pulls ~9 GB of Docker images and boots Temporal + Postgres + Redis; allow 2-3 minutes.)" -ForegroundColor DarkGray
  docker compose -f "$root\services\postiz\docker-compose.yaml" up -d
}

Write-Host ""
& "$PSScriptRoot\status.ps1"
