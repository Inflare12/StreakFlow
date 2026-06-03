$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projectRoot

if (-not (Test-Path ".env.local") -and (Test-Path ".env.example")) {
  Copy-Item ".env.example" ".env.local"
  Write-Host "Created .env.local from .env.example. Fill it in for Supabase, Stripe, and notifications."
}

if (-not (Test-Path "node_modules")) {
  Write-Host "Installing dependencies. This only happens the first time..."
  npm.cmd install
}

$appUrl = "http://localhost:3000"
$alreadyRunning = $false

try {
  $response = Invoke-WebRequest -Uri $appUrl -UseBasicParsing -TimeoutSec 2
  $alreadyRunning = $response.StatusCode -ge 200
} catch {
  $alreadyRunning = $false
}

if (-not $alreadyRunning) {
  Write-Host "Starting StreakFlow..."
  Start-Process -FilePath "npm.cmd" -ArgumentList "run", "dev" -WorkingDirectory $projectRoot -WindowStyle Minimized
}

Write-Host "Waiting for StreakFlow at $appUrl ..."

for ($attempt = 1; $attempt -le 45; $attempt++) {
  try {
    $response = Invoke-WebRequest -Uri $appUrl -UseBasicParsing -TimeoutSec 2
    if ($response.StatusCode -ge 200) {
      Start-Process $appUrl
      exit 0
    }
  } catch {
    Start-Sleep -Seconds 1
  }
}

Write-Host "StreakFlow did not respond yet. The dev server window may still be starting."
Write-Host "Open $appUrl manually after a few seconds."
Read-Host "Press Enter to close"
