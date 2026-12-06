import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AliceIcon } from "./icons/AliceIcon";
import {
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Package,
  Search,
  Terminal,
  X,
} from "lucide-react";

export interface Skill {
  name: string;
  slug?: string;
  description: string;
  category: string;
  categoryLabel: string;
  source: string;
  tags: string[];
  platforms: string[];
  docsPath?: string;
}

interface SkillsCatalogLabels {
  search: string;
  allCategories: string;
  results: string;
  badge: string;
  title: string;
  subtitle: string;
  moreTitle: string;
  moreDesc: string;
  docsCta: string;
  tierAll: string;
  tierBundled: string;
  tierOptional: string;
  platform: string;
  allPlatforms: string;
  category: string;
  loadMore: string;
  installLabel: string;
  viewDocs: string;
  close: string;
  tagsLabel: string;
  platformsLabel: string;
  descriptionLabel: string;
  empty: string;
  sourceLabel: string;
  bundled: string;
  optional: string;
  copy: string;
  copied: string;
}

interface SkillsCatalogProps {
  skills: Skill[];
  labels: SkillsCatalogLabels;
  docsBase: string;
}

const suits = ["♠", "♥", "♦", "♣"];
const suitColors = ["suit-spade", "suit-heart", "suit-diamond", "suit-club"];
const suitBorders = ["border-suit-spade", "border-suit-heart", "border-suit-diamond", "border-suit-club"];
const suitBgs = ["bg-suit-spade", "bg-suit-heart", "bg-suit-diamond", "bg-suit-club"];
const PAGE_SIZE = 24;

type Tier = "all" | "built-in" | "optional";

function prettyPlatform(platform: string): string {
  if (platform === "macos") return "macOS";
  return platform.charAt(0).toUpperCase() + platform.slice(1);
}

export function SkillsCatalog({ skills, labels, docsBase }: SkillsCatalogProps) {
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState<Tier>("all");
  const [category, setCategory] = useState<string | null>(null);
  const [platform, setPlatform] = useState<string | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<Skill | null>(null);
  const [copied, setCopied] = useState(false);

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of skills) map.set(s.categoryLabel, (map.get(s.categoryLabel) ?? 0) + 1);
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [skills]);

  const platforms = useMemo(() => {
    const set = new Set<string>();
    for (const s of skills) for (const p of s.platforms ?? []) set.add(p.toLowerCase());
    const order = ["linux", "macos", "windows"];
    return [...set].sort((a, b) => {
      const ai = order.indexOf(a);
      const bi = order.indexOf(b);
      if (ai !== -1 || bi !== -1) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      return a.localeCompare(b);
    });
  }, [skills]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skills.filter((s) => {
      if (tier !== "all" && s.source !== tier) return false;
      if (category && s.categoryLabel !== category) return false;
      if (platform && !(s.platforms ?? []).map((p) => p.toLowerCase()).includes(platform)) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.categoryLabel.toLowerCase().includes(q) ||
        (s.tags ?? []).some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [skills, query, tier, category, platform]);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [query, tier, category, platform]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selected]);

  useEffect(() => {
    setCopied(false);
  }, [selected]);

  const shown = filtered.slice(0, visible);
  const tierCounts = useMemo(
    () => ({
      all: skills.length,
      "built-in": skills.filter((s) => s.source === "built-in").length,
      optional: skills.filter((s) => s.source === "optional").length,
    }),
    [skills]
  );

  const installCommand =
    selected?.source === "optional" && selected.docsPath
      ? `alice skills install official/${selected.docsPath.replace(/^optional\//, "")}`
      : null;

  const copyInstall = async () => {
    if (!installCommand) return;
    try {
      await navigator.clipboard.writeText(installCommand);
    } catch {
      /* Clipboard may be unavailable; the command remains visible. */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const tierOptions: { key: Tier; label: string; count: number }[] = [
    { key: "all", label: labels.tierAll, count: tierCounts.all },
    { key: "built-in", label: labels.tierBundled, count: tierCounts["built-in"] },
    { key: "optional", label: labels.tierOptional, count: tierCounts.optional },
  ];

  return (
    <div>
      {/* Controls */}
      <div className="mb-10 flex flex-col gap-4">
        <div className="relative mx-auto w-full max-w-xl">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-rpm-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.search}
            aria-label={labels.search}
            className="w-full rounded-full border border-rpm-highlight-med/50 bg-rpm-base/80 py-3 pl-11 pr-4 text-sm text-rpm-text placeholder:text-rpm-muted/70 outline-none transition focus:border-rpm-iris/60 focus:bg-rpm-surface"
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {tierOptions.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setTier(option.key)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                tier === option.key
                  ? "border-rpm-rose bg-rpm-rose text-rpm-base"
                  : "border-rpm-highlight-med/40 bg-rpm-surface/40 text-rpm-subtle hover:border-rpm-iris/40 hover:text-rpm-text"
              }`}
            >
              {option.key === "optional" ? <Package className="h-3 w-3" /> : option.key === "built-in" ? <AliceIcon name="cards" className="h-3 w-3" /> : null}
              {option.label} ({option.count})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="relative">
            <select
              value={category ?? ""}
              onChange={(e) => setCategory(e.target.value || null)}
              aria-label={labels.category}
              className="appearance-none rounded-full border border-rpm-highlight-med/40 bg-rpm-surface/40 py-1.5 pl-4 pr-9 text-xs font-medium text-rpm-subtle outline-none transition focus:border-rpm-iris/60"
            >
              <option value="">{labels.allCategories} ({skills.length})</option>
              {categories.map(([cat, n]) => (
                <option key={cat} value={cat}>{cat} ({n})</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-rpm-muted" />
          </div>

          <div className="relative">
            <select
              value={platform ?? ""}
              onChange={(e) => setPlatform(e.target.value || null)}
              aria-label={labels.platform}
              className="appearance-none rounded-full border border-rpm-highlight-med/40 bg-rpm-surface/40 py-1.5 pl-4 pr-9 text-xs font-medium text-rpm-subtle outline-none transition focus:border-rpm-iris/60"
            >
              <option value="">{labels.allPlatforms}</option>
              {platforms.map((p) => (
                <option key={p} value={p}>{prettyPlatform(p)}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-rpm-muted" />
          </div>
        </div>

        <p className="text-center text-xs text-rpm-muted" aria-live="polite">
          {filtered.length} {labels.results}
        </p>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="card-alice mx-auto max-w-xl border-suit-diamond bg-suit-diamond p-10 text-center">
          <Search className="mx-auto mb-4 h-8 w-8 text-rpm-muted" />
          <p className="text-sm text-rpm-subtle">{labels.empty}</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((skill, i) => {
            const idx = i % 4;
            const suit = suits[idx];
            const colorCls = suitColors[idx];
            const borderCls = suitBorders[idx];
            const bgCls = suitBgs[idx];
            return (
              <motion.article
                key={`${skill.source}-${skill.name}`}
                role="button"
                tabIndex={0}
                onClick={() => setSelected(skill)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(skill);
                  }
                }}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4 }}
                className={`card-alice block w-full cursor-pointer text-left ${borderCls} ${bgCls}`}
              >
                <span aria-hidden className={`suit-watermark ${colorCls}`}>{suit}</span>
                <span aria-hidden className={`suit-corner suit-corner-tl ${colorCls}`}>{suit}</span>
                <span aria-hidden className={`suit-corner suit-corner-br ${colorCls}`}>{suit}</span>
                <div className="p-6 pt-12">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${borderCls} ${colorCls}`}>
                      {skill.categoryLabel}
                    </span>
                    <span className="shrink-0 rounded-full bg-rpm-base/60 px-2 py-0.5 text-[10px] text-rpm-muted">
                      {skill.source === "optional" ? labels.optional : labels.bundled}
                    </span>
                  </div>
                  <h3 className="font-display text-lg text-rpm-text">{skill.name}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-rpm-subtle">{skill.description}</p>
                  {(skill.tags?.length ?? 0) > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {skill.tags.slice(0, 4).map((tag) => (
                        <span key={tag} className="rounded bg-rpm-base/70 px-2 py-0.5 text-[10px] text-rpm-muted">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Load more */}
      {visible < filtered.length && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
            className="inline-flex items-center gap-2 rounded-full border border-rpm-highlight-med/50 bg-rpm-surface/60 px-6 py-3 text-sm font-medium text-rpm-text transition hover:border-rpm-iris hover:text-rpm-iris"
          >
            {labels.loadMore} ({filtered.length - visible})
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Detail dialog */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              aria-label={labels.close}
              onClick={() => setSelected(null)}
              className="absolute inset-0 cursor-default bg-rpm-base/80 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="skill-dialog-title"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="card-alice relative z-10 max-h-[85vh] w-full max-w-2xl overflow-y-auto border-suit-heart bg-suit-heart"
            >
              <span aria-hidden className="suit-watermark suit-heart">♥</span>
              <div className="p-6 pt-12 sm:p-8 sm:pt-14">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label={labels.close}
                  className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-rpm-highlight-med/50 bg-rpm-base/70 text-rpm-subtle transition hover:border-rpm-rose hover:text-rpm-rose"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-rpm-highlight-med/50 bg-rpm-base/60 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rpm-foam">
                    {selected.categoryLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-rpm-base/60 px-2.5 py-0.5 text-[10px] text-rpm-muted">
                    {selected.source === "optional" ? <Package className="h-3 w-3" /> : <AliceIcon name="cards" className="h-3 w-3" />}
                    {selected.source === "optional" ? labels.optional : labels.bundled}
                  </span>
                </div>

                <h2 id="skill-dialog-title" className="mt-3 font-display text-2xl text-rpm-text">{selected.name}</h2>
                <p className="mt-3 text-sm leading-relaxed text-rpm-subtle">{selected.description}</p>

                {(selected.tags?.length ?? 0) > 0 && (
                  <div className="mt-5">
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-rpm-muted">{labels.tagsLabel}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selected.tags.map((tag) => (
                        <span key={tag} className="rounded bg-rpm-base/70 px-2 py-0.5 text-[11px] text-rpm-subtle">{tag}</span>
                      ))}
                    </div>
                  </div>
                )}

                {(selected.platforms?.length ?? 0) > 0 && (
                  <div className="mt-5">
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-rpm-muted">{labels.platformsLabel}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selected.platforms.map((p) => (
                        <span key={p} className="rounded-full border border-rpm-highlight-med/40 bg-rpm-base/50 px-2.5 py-0.5 text-[11px] text-rpm-subtle">{prettyPlatform(p)}</span>
                      ))}
                    </div>
                  </div>
                )}

                {installCommand && (
                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-rpm-muted">{labels.installLabel}</p>
                      <button
                        type="button"
                        onClick={() => void copyInstall()}
                        className="inline-flex items-center gap-1 rounded-md border border-rpm-highlight-med/40 bg-rpm-base/70 px-2 py-0.5 text-[10px] text-rpm-muted transition hover:border-rpm-iris hover:text-rpm-iris"
                      >
                        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        {copied ? labels.copied : labels.copy}
                      </button>
                    </div>
                    <pre className="overflow-x-auto rounded-lg border border-rpm-highlight-med/40 bg-rpm-base/80 px-3 py-2 font-mono text-[11px] leading-relaxed text-rpm-subtle">
                      <Terminal className="mr-1 inline h-3 w-3 align-[-1px] text-rpm-muted" />
                      {installCommand}
                    </pre>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={selected.docsPath ? `${docsBase}${selected.docsPath}` : docsBase}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-rpm-rose px-5 py-2.5 text-sm font-medium text-rpm-base transition hover:bg-rpm-foam"
                  >
                    <BookOpen className="h-4 w-4" />
                    {labels.viewDocs}
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
