# Deploy Tvesha typing site to Netlify (command line).
# First time only: npm install  →  npm run login  →  npm run init
# Every update: npm run deploy

Set-Location $PSScriptRoot
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  Write-Error "Install Node.js (includes npm) from https://nodejs.org then retry."
  exit 1
}
if (-not (Test-Path "node_modules")) {
  npm install
}
npm run deploy
