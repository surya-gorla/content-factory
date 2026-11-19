param(
  [ValidateSet("run", "check", "status", "history", "clear-history", "build")]
  [string]$Action = "check",

  [string]$StreamUrl = "",
  [int]$DurationMinutes = 10,
  [int]$Threshold = 70,
  [int]$ClipLength = 30,
  [int]$MaxClips = 3,
  [int]$MaxDaily = 15,
  [string]$Platforms = "tiktok,youtube,instagram",
  [bool]$DryRun = $true
)

$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$ClipperRepo = Join-Path $ProjectRoot "services\lxgic-clipper"
$DockerfileDir = Join-Path $ProjectRoot "config\live-clipper"
$OutputDir = Join-Path $ProjectRoot "output\live-clips"
$ImageName = "content-factory-live-clipper"

if (-not (Test-Path $ClipperRepo)) {
  Write-Error "lxgic-clipper is not cloned at $ClipperRepo"
  exit 1
}

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null

function Build-LiveClipperImage {
  Write-Host "Building lightweight live-clipper Docker image ($ImageName) from openshorts-main-backend..." -ForegroundColor Cyan
  docker build -t $ImageName $DockerfileDir
  if ($LASTEXITCODE -ne 0) {
    Write-Error "Docker build failed. Make sure Docker Desktop is running and openshorts-main-backend image exists."
    exit 1
  }
}

if ($Action -eq "build") {
  Build-LiveClipperImage
  exit 0
}

# Build automatically on first run if image doesn't exist
$imgExists = docker images -q $ImageName 2>$null
if (-not $imgExists) {
  Build-LiveClipperImage
}

if (($Action -in @("run", "check")) -and [string]::IsNullOrWhiteSpace($StreamUrl)) {
  Write-Error "Please provide -StreamUrl (e.g., https://www.twitch.tv/channel, https://kick.com/channel, or https://www.youtube.com/watch?v=...)"
  exit 1
}

# Load optional config/.env values if present
$EnvFile = Join-Path $ProjectRoot "config\.env"
$PostizKey = $env:POSTIZ_API_KEY
$PostizBase = $env:POSTIZ_BASE_URL
if (Test-Path $EnvFile) {
  Get-Content $EnvFile | ForEach-Object {
    $line = $_.Trim()
    if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
      $parts = $line.Split("=", 2)
      if ($parts[0].Trim() -eq "POSTIZ_API_KEY" -and -not $PostizKey) { $PostizKey = $parts[1].Trim() }
      if ($parts[0].Trim() -eq "POSTIZ_BASE_URL" -and -not $PostizBase) { $PostizBase = $parts[1].Trim() }
    }
  }
}

$dryRunVal = if ($DryRun) { "true" } else { "false" }

$dockerArgs = @(
  "run", "--rm",
  "-e", "HOME=/data",
  "-e", "CLIPPER_STREAM_URL=$StreamUrl",
  "-e", "CLIPPER_DURATION=$DurationMinutes",
  "-e", "CLIPPER_THRESHOLD=$Threshold",
  "-e", "CLIPPER_CLIP_LENGTH=$ClipLength",
  "-e", "CLIPPER_MAX_CLIPS=$MaxClips",
  "-e", "CLIPPER_MAX_DAILY=$MaxDaily",
  "-e", "CLIPPER_PLATFORMS=$Platforms",
  "-e", "CLIPPER_DRY_RUN=$dryRunVal",
  "-v", "$($ClipperRepo):/clipper:ro",
  "-v", "$($OutputDir):/data"
)

if ($PostizKey) { $dockerArgs += @("-e", "POSTIZ_API_KEY=$PostizKey") }
if ($PostizBase) { $dockerArgs += @("-e", "POSTIZ_BASE_URL=$PostizBase") }

$dockerArgs += @($ImageName, "bash", "/clipper/scripts/clipper-agent.sh", $Action)

Write-Host "Running lxgic-clipper ($Action) [DryRun=$dryRunVal]..." -ForegroundColor Cyan
if ($StreamUrl) { Write-Host "Stream: $StreamUrl" -ForegroundColor Gray }
Write-Host "Output folder: $OutputDir\.lxgic-clipper\clips" -ForegroundColor Gray

& docker @dockerArgs
exit $LASTEXITCODE
