#!/usr/bin/env bash
# ============================================================================
# Alice Agent — website launcher (Linux / macOS / Termux)
# ============================================================================
# Thin, versionless launcher: the real installer lives in the repository
# (`scripts/install.sh`), so the site can never drift from it. Every run
# fetches the current script from `main` and forwards the arguments.
#
# Canonical usage:
#   curl -fsSL https://alice-agent.stuko.dev/install.sh | bash
#
# With options:
#   curl -fsSL https://alice-agent.stuko.dev/install.sh | bash -s -- --no-venv
#   bash install.sh --tag v0.24.0
#
# The underlying installer accepts (among others):
#   --tag <vX.Y.Z>    install that release tag instead of the default branch
#   --no-venv         skip venv creation
#   --skip-setup      skip the post-install setup wizard
#
# Standalone CLI binary for Linux is on the site's download card (latest
# release, `alice-linux-x86_64.tar.gz`).
# ============================================================================

set -euo pipefail

REPO="Stuko0/alice-agent"
URL="https://raw.githubusercontent.com/${REPO}/main/scripts/install.sh"

log()  { printf '\033[36mℹ\033[0m  %s\n' "$1"; }
fail() { printf '\033[31m✘\033[0m  %s\n' "$1" >&2; exit 1; }

command -v curl >/dev/null 2>&1 || fail "curl is required to download the installer"

log "Fetching the canonical installer from ${REPO} ..."

TMP="$(mktemp "${TMPDIR:-/tmp}/alice-install.XXXXXX")"
cleanup() { rm -f "$TMP"; }
trap cleanup EXIT INT TERM

if ! curl -fsSL --retry 3 --retry-delay 1 -H 'Cache-Control: no-cache' "$URL" -o "$TMP"; then
    fail "Could not download the installer from GitHub: ${URL}"
fi

# Refuse to execute a captive-portal / error page.
grep -q "Alice Agent Installer" "$TMP" || fail "Downloaded file does not look like the Alice installer (network/proxy page?)"

bash "$TMP" "$@"
