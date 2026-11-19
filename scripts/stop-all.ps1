param(
  [switch]$OpenShortsOnly,
  [switch]$PostizOnly
)

$root = Split-Path -Parent $PSScriptRoot

if (-not $PostizOnly) {
  Write-Host "==> Stopping OpenShorts..." -ForegroundColor Yellow
  docker compose -f "$root\services\openshorts\docker-compose.yml" down
}

if (-not $OpenShortsOnly) {
  Write-Host "==> Stopping Postiz..." -ForegroundColor Yellow
  docker compose -f "$root\services\postiz\docker-compose.yaml" down
}
