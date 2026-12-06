/**
 * Resolve the latest Alice Agent release from GitHub at build time.
 *
 * Two rules shape this file:
 *
 * 1. **Always the latest release.** Every download href points at
 *    `releases/latest/download/<asset>`, which GitHub redirects to the newest
 *    release. The build-time fetch only decides which asset *names* exist and
 *    what version to print, so a static build can never pin a stale binary as
 *    long as asset names are stable.
 * 2. **Degrade, never break.** If the API is unreachable (rate limit, offline
 *    build) we fall back to the documented asset names and a known-good tag.
 *    If an asset disappears from a release, the UI hides that card instead of
 *    linking to a 404 — and the command installers always remain.
 *
 * Asset names the release pipeline publishes (see the repo's workflows):
 *   alice-desktop-amd64-installer.exe      Windows NSIS installer (user scope)
 *   alice-desktop.exe (+ .sha256)          Windows Wails shell (portable)
 *   resources.zip (+ .sha256)              Windows backend bundle for the shell
 *   alice-linux-x86_64.tar.gz              Linux CLI binary
 */

export interface ReleaseAsset {
  name: string;
  /** Always the `latest/download` URL: fresh even without a rebuild. */
  url: string;
  /** Same name + `.sha256` sidecar, when the release publishes one. */
  sha256Url: string | null;
  size: number | null;
}

export interface ReleaseInfo {
  tag: string;
  /** tag without leading "v" */
  version: string;
  /** Human page for the release (changelog, all assets). */
  pageUrl: string;
  /** Windows desktop: the installer is the primary download. */
  windowsInstaller: ReleaseAsset | null;
  /** Windows desktop: bare shell + backend bundle (portable/advanced). */
  windowsPortable: ReleaseAsset | null;
  windowsResources: ReleaseAsset | null;
  /** Linux: standalone CLI tarball. */
  linuxCli: ReleaseAsset | null;
  /** True when the release carries the Windows installer (new pipeline). */
  hasWindowsInstaller: boolean;
  /** True when any graphical artifact exists at all. */
  hasDesktopArtifacts: boolean;
  /** True when the build-time API call succeeded (vs the fallback). */
  live: boolean;
}

const REPO = "Stuko0/alice-agent";
const LATEST = `https://github.com/${REPO}/releases/latest/download`;
const RELEASES_PAGE = `https://github.com/${REPO}/releases`;

const WINDOWS_INSTALLER = "alice-desktop-amd64-installer.exe";
const WINDOWS_SHELL = "alice-desktop.exe";
const WINDOWS_BUNDLE = "resources.zip";
const LINUX_CLI = "alice-linux-x86_64.tar.gz";

/** Last known-good tag: only used when the API can't be reached. */
const FALLBACK_TAG = "v0.24.0";

const asset = (
  name: string,
  exists: boolean,
  sizes: Map<string, number | null> = new Map(),
  checksummed = true,
): ReleaseAsset | null =>
  exists
    ? {
        name,
        url: `${LATEST}/${name}`,
        sha256Url: checksummed ? `${LATEST}/${name}.sha256` : null,
        size: sizes.get(name) ?? null,
      }
    : null;

function fallbackRelease(): ReleaseInfo {
  return {
    tag: FALLBACK_TAG,
    version: FALLBACK_TAG.replace(/^v/, ""),
    pageUrl: RELEASES_PAGE,
    windowsInstaller: null,
    windowsPortable: asset(WINDOWS_SHELL, true),
    windowsResources: asset(WINDOWS_BUNDLE, true),
    linuxCli: asset(LINUX_CLI, true, new Map(), false),
    hasWindowsInstaller: false,
    hasDesktopArtifacts: true,
    live: false,
  };
}

// One API call per build process (frontmatter runs once per lang per page).
let cached: Promise<ReleaseInfo> | null = null;

// Real GitHub star count, fetched at build time (never hardcoded).
// The fallback is the last known count so a rate-limited API cannot break the build.
let starsCached: Promise<number> | null = null;
const FALLBACK_STARS = 2;

/** Unauthenticated GitHub API is rate-limited on shared build IPs. ungh.cc is a read-only mirror. */
async function fetchStarsFromMirror(): Promise<number | null> {
  try {
    const res = await fetch(`https://ungh.cc/repos/${REPO}`, {
      headers: { "User-Agent": "alice-web", Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`ungh ${res.status}`);
    const payload = (await res.json()) as { repo?: { stars?: number } };
    return typeof payload.repo?.stars === "number" ? payload.repo.stars : null;
  } catch (err) {
    console.warn(`[stars] mirror unreachable: ${err}`);
    return null;
  }
}

export async function getStars(): Promise<number> {
  starsCached ??= (async () => {
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}`, {
        headers: { "User-Agent": "alice-web", Accept: "application/vnd.github+json" },
      });
      if (!res.ok) throw new Error(`GitHub API ${res.status}`);
      const repo = await res.json();
      return typeof repo.stargazers_count === "number" ? repo.stargazers_count : FALLBACK_STARS;
    } catch (err) {
      console.warn(`[stars] GitHub API unreachable, trying mirror: ${err}`);
      const mirror = await fetchStarsFromMirror();
      if (mirror !== null) return mirror;
      starsCached = null;
      return FALLBACK_STARS;
    }
  })();
  return starsCached;
}

export async function getLatestRelease(): Promise<ReleaseInfo> {
  cached ??= fetchLatest().catch((err) => {
    console.warn(`[releases] GitHub API unreachable, using fallback: ${err}`);
    cached = null; // allow a retry on the next build if this one failed
    return fallbackRelease();
  });
  return cached;
}

type ApiAsset = { name: string; browser_download_url: string; size?: number };

async function fetchLatest(): Promise<ReleaseInfo> {
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: { "User-Agent": "alice-web", Accept: "application/vnd.github+json" },
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);

  const rel = (await res.json()) as { tag_name?: string; html_url?: string; assets?: ApiAsset[] };
  const tag = rel.tag_name ?? FALLBACK_TAG;
  const names = (rel.assets ?? []).map((a) => a.name);
  const has = (name: string) => names.includes(name);
  const sizes = new Map((rel.assets ?? []).map((a) => [a.name, typeof a.size === "number" ? a.size : null]));

  // Prefer the NSIS installer; fall back to any installer-shaped asset (older
  // Electron-era releases used `Alice-<version>-Setup.exe`), then the shell.
  const installerName =
    names.find((n) => n === WINDOWS_INSTALLER) ?? names.find((n) => /installer.*\.exe$/i.test(n)) ?? null;
  const installer = installerName
    ? { name: installerName, url: `${LATEST}/${installerName}`, sha256Url: `${LATEST}/${installerName}.sha256`, size: sizes.get(installerName) ?? null }
    : null;

  const windowsPortable = asset(WINDOWS_SHELL, has(WINDOWS_SHELL), sizes);
  const windowsResources = asset(WINDOWS_BUNDLE, has(WINDOWS_BUNDLE), sizes);
  const linuxCli = names.includes(LINUX_CLI)
    ? { name: LINUX_CLI, url: `${LATEST}/${LINUX_CLI}`, sha256Url: null, size: sizes.get(LINUX_CLI) ?? null }
    : null;

  return {
    tag,
    version: tag.replace(/^v/, ""),
    pageUrl: rel.html_url ?? `${RELEASES_PAGE}/tag/${tag}`,
    windowsInstaller: installer,
    windowsPortable,
    windowsResources,
    linuxCli,
    hasWindowsInstaller: Boolean(installer),
    hasDesktopArtifacts: Boolean(installer || windowsPortable),
    live: true,
  };
}
