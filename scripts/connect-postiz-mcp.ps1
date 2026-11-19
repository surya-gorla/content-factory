param(
  [string]$ApiKey,
  [string]$BaseUrl = "http://localhost:4007"
)

$ErrorActionPreference = "Stop"

if (-not $ApiKey) {
  $secure = Read-Host "Paste your Postiz Public API key (from Postiz -> Settings -> Public API)" -AsSecureString
  $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { $ApiKey = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr) } finally { [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
}

$ApiKey = $ApiKey.Trim()
if (-not $ApiKey) { throw "Postiz API key cannot be empty." }

$mcpUrl = "$($BaseUrl.TrimEnd('/'))/mcp/$ApiKey"

Write-Host "==> Verifying Postiz MCP endpoint..." -ForegroundColor Cyan
try {
  $probe = Invoke-WebRequest -Uri $mcpUrl -Method POST -ContentType "application/json" -Headers @{ Accept = "application/json, text/event-stream" } -Body '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"content-factory","version":"1.0"}}}' -UseBasicParsing -TimeoutSec 10
  Write-Host "    Postiz MCP responded HTTP $($probe.StatusCode)" -ForegroundColor Green
} catch {
  Write-Warning "Could not reach $BaseUrl/mcp/<key> right now ($($_.Exception.Message)). Continuing to save MCP registration anyway."
}

# 1. Update Antigravity global + all T3 Code Antigravity profiles
$jsonTargets = @("C:\Users\gorla\.gemini\config\mcp_config.json")
$t3ProfilesRoot = "C:\Users\gorla\.t3\userdata\providers\antigravity"
if (Test-Path $t3ProfilesRoot) {
  Get-ChildItem $t3ProfilesRoot -Directory | ForEach-Object {
    $cfg = Join-Path $_.FullName "config\mcp_config.json"
    if (Test-Path $cfg) { $jsonTargets += $cfg }
  }
}

foreach ($cfgPath in $jsonTargets) {
  node -e "
    const fs = require('fs');
    const p = process.argv[1];
    const url = process.argv[2];
    const obj = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')) : { mcpServers: {} };
    obj.mcpServers = obj.mcpServers || {};
    obj.mcpServers.postiz = { url };
    fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  " $cfgPath $mcpUrl
  Write-Host "[OK] Updated $cfgPath" -ForegroundColor Green
}

# 2. Update Codex
codex mcp remove postiz 2>$null | Out-Null
codex mcp add postiz --url $mcpUrl
Write-Host "[OK] Registered postiz in Codex" -ForegroundColor Green

Write-Host ""
Write-Host "Done! Open a NEW thread in T3 Code (or restart your client) to load Postiz MCP tools." -ForegroundColor Cyan
