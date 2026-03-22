# Create the repo on GitHub and push (after one-time: gh auth login)
# Usage: .\github-push.ps1
#        .\github-push.ps1 -RepoName "my-typing-site" -Private

param(
  [string]$RepoName = "tvesha-typing",
  [switch]$Private
)

Set-Location $PSScriptRoot

$gh = Join-Path ${env:ProgramFiles} "GitHub CLI\gh.exe"
if (-not (Test-Path $gh)) {
  $gh = "gh"
}

& $gh auth status 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Log in to GitHub first (one time):" -ForegroundColor Yellow
  Write-Host "  gh auth login" -ForegroundColor Cyan
  exit 1
}

$visibility = if ($Private) { "--private" } else { "--public" }
Write-Host "Creating github.com/$RepoName and pushing..." -ForegroundColor Green
& $gh repo create $RepoName $visibility --source . --remote origin --push
if ($LASTEXITCODE -ne 0) {
  Write-Host "If the name is taken, run: .\github-push.ps1 -RepoName another-name" -ForegroundColor Yellow
  exit $LASTEXITCODE
}
