$ErrorActionPreference = "SilentlyContinue"

function Test-Endpoint($name, $url, $method = "GET", $body = $null) {
  try {
    $params = @{ Uri = $url; Method = $method; UseBasicParsing = $true; TimeoutSec = 3 }
    if ($body) {
      $params.ContentType = "application/json"
      $params.Headers = @{ Accept = "application/json, text/event-stream" }
      $params.Body = $body
    }
    $r = Invoke-WebRequest @params
    Write-Host ("[OK]   {0,-20} {1} (HTTP {2})" -f $name, $url, $r.StatusCode) -ForegroundColor Green
  } catch {
    $code = $_.Exception.Response.StatusCode.value__
    if ($code -and $code -lt 500) {
      Write-Host ("[OK]   {0,-20} {1} (HTTP {2})" -f $name, $url, $code) -ForegroundColor Green
    } else {
      Write-Host ("[DOWN] {0,-20} {1}" -f $name, $url) -ForegroundColor Red
    }
  }
}

Write-Host "=== Content Factory Service Status ===" -ForegroundColor Cyan
Test-Endpoint "OpenShorts UI" "http://localhost:5175/"
Test-Endpoint "OpenShorts MCP" "http://localhost:8000/mcp" "POST" '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
Test-Endpoint "Postiz UI" "http://localhost:4007/"
Test-Endpoint "Temporal UI" "http://localhost:8080/"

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
