# ============================================================================
# Alice Agent — website launcher (Windows)
# ============================================================================
# This file is a thin, versionless launcher. The real installer lives in the
# repository (`scripts/install.ps1`) so the website can never drift from it:
# every run fetches the current script from `main`.
#
# Canonical usage:
#   iex (irm https://alice-agent.stuko.dev/install.ps1)
#
# With options (PowerShell 7 / Windows PowerShell 5.1):
#   $s = irm https://alice-agent.stuko.dev/install.ps1
#   & ([scriptblock]::Create($s)) -Tag v0.24.0 -IncludeDesktop
#
# Useful switches the underlying installer accepts:
#   -Tag <vX.Y.Z>       install that release tag instead of the default branch
#   -IncludeDesktop     force the desktop app even outside a graphical session
#   -NoDesktop          never install the desktop (servers / automation)
#   -NoVenv, -SkipSetup advanced install options
#
# Just want the desktop app? Use the Windows button on the site: it downloads
# the NSIS installer straight from the latest GitHub release (user scope, no
# UAC, no Python/Node needed).
# ============================================================================

[CmdletBinding(PositionalBinding = $false)]
param(
    [Parameter(ValueFromRemainingArguments = $true)]
    [object[]]$Forwarded = @()
)

$ErrorActionPreference = "Stop"

$repo = "Stuko0/alice-agent"
$url = "https://raw.githubusercontent.com/$repo/main/scripts/install.ps1"

Write-Host ""
Write-Host "  Alice Agent installer" -ForegroundColor Magenta
Write-Host "  Fetching the canonical installer from $repo ..." -ForegroundColor DarkGray
Write-Host ""

try {
    $body = Invoke-RestMethod -Uri $url -Headers @{
        "User-Agent"    = "alice-web-launcher"
        "Cache-Control" = "no-cache"
    } -UseBasicParsing -ErrorAction Stop
} catch {
    Write-Host "Could not download the installer from GitHub: $_" -ForegroundColor Red
    Write-Host "Download it manually: https://github.com/$repo/blob/main/scripts/install.ps1" -ForegroundColor Yellow
    exit 1
}

# Cheap sanity check: refuse to execute a captive-portal / error page.
if ($body -notmatch "Alice Agent Installer") {
    Write-Host "The downloaded script does not look like the Alice installer (network/proxy page?)." -ForegroundColor Red
    Write-Host "Download it manually: https://github.com/$repo/blob/main/scripts/install.ps1" -ForegroundColor Yellow
    exit 1
}

# Execute in-process so `exit` inside the installer behaves normally and the
# user's PowerShell session sees its output.
& ([scriptblock]::Create($body)) @Forwarded
