import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  Clock,
  Copy,
  Mail,
  Search,
  Sun,
  Terminal,
} from "lucide-react";

export interface BlueprintField {
  name: string;
  type?: string;
  label?: string;
  default?: string;
  options?: string[];
}

export interface Blueprint {
  key: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  schedule: string;
  scheduleHuman: string;
  command: string;
  appUrl?: string;
  fields?: BlueprintField[];
}

interface BlueprintsGridLabels {
  all: string;
  scheduleLabel: string;
  commandLabel: string;
  badge: string;
  title: string;
  subtitle: string;
  guideCta: string;
  search: string;
  results: string;
  empty: string;
  copy: string;
  copied: string;
  openInAlice: string;
  delivery: string;
  categories: Record<string, string>;
  deliveryTargets: Record<string, string>;
}

interface BlueprintsGridProps {
  blueprints: Blueprint[];
  labels: BlueprintsGridLabels;
}

const suits = ["♠", "♥", "♦", "♣"];
const suitColors = ["suit-spade", "suit-heart", "suit-diamond", "suit-club"];
const suitBorders = ["border-suit-spade", "border-suit-heart", "border-suit-diamond", "border-suit-club"];
const suitBgs = ["bg-suit-spade", "bg-suit-heart", "bg-suit-diamond", "bg-suit-club"];

const categoryIcons: Record<string, typeof Sun> = {
  daily: Sun,
  weekly: CalendarDays,
  email: Mail,
  general: BookOpen,
};

function deliveryTargets(blueprint: Blueprint): string[] {
  const field = blueprint.fields?.find((f) => f.name === "deliver");
  if (field?.options?.length) return field.options;
  const match = blueprint.command.match(/deliver=([^&\s]+)/i);
  return match ? [decodeURIComponent(match[1])] : [];
}

function prettyTarget(target: string, labels: BlueprintsGridLabels): string {
  const known = labels.deliveryTargets[target];
  if (known) return known;
  return target.charAt(0).toUpperCase() + target.slice(1);
}

export function BlueprintsGrid({ blueprints, labels }: BlueprintsGridProps) {
  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const b of blueprints) map.set(b.category, (map.get(b.category) ?? 0) + 1);
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [blueprints]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blueprints.filter((b) => {
      if (category && b.category !== category) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.command.toLowerCase().includes(q) ||
        (b.tags ?? []).some((tag) => tag.toLowerCase().includes(q)) ||
        (labels.categories[b.category] ?? b.category).toLowerCase().includes(q)
      );
    });
  }, [blueprints, category, query, labels.categories]);

  const copyCommand = async (blueprint: Blueprint) => {
    try {
      await navigator.clipboard.writeText(blueprint.command);
    } catch {
      /* Clipboard can be unavailable in insecure contexts; the command stays visible. */
    }
    setCopied(blueprint.key);
    window.setTimeout(() => setCopied((current) => (current === blueprint.key ? null : current)), 1800);
  };

  return (
    <div>
      {/* Search + filters */}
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
          <button
            type="button"
            onClick={() => setCategory(null)}
            className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
              category === null
                ? "border-rpm-rose bg-rpm-rose text-rpm-base"
                : "border-rpm-highlight-med/40 bg-rpm-surface/40 text-rpm-subtle hover:border-rpm-iris/40 hover:text-rpm-text"
            }`}
          >
            {labels.all} ({blueprints.length})
          </button>
          {categories.map(([cat, n]) => {
            const Icon = categoryIcons[cat] ?? BookOpen;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat === category ? null : cat)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                  cat === category
                    ? "border-rpm-rose bg-rpm-rose text-rpm-base"
                    : "border-rpm-highlight-med/40 bg-rpm-surface/40 text-rpm-subtle hover:border-rpm-iris/40 hover:text-rpm-text"
                }`}
              >
                <Icon className="h-3 w-3" />
                {labels.categories[cat] ?? cat} ({n})
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs text-rpm-muted" aria-live="polite">
          {filtered.length} / {blueprints.length} {labels.results}
        </p>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="card-alice mx-auto max-w-xl border-suit-diamond bg-suit-diamond p-10 text-center">
          <Search className="mx-auto mb-4 h-8 w-8 text-rpm-muted" />
          <p className="text-sm text-rpm-subtle">{labels.empty}</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((bp, i) => {
            const idx = i % 4;
            const suit = suits[idx];
            const colorCls = suitColors[idx];
            const borderCls = suitBorders[idx];
            const bgCls = suitBgs[idx];
            const CategoryIcon = categoryIcons[bp.category] ?? BookOpen;
            const targets = deliveryTargets(bp);
            const isCopied = copied === bp.key;
            return (
              <motion.article
                key={bp.key}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4 }}
                className={`card-alice ${borderCls} ${bgCls}`}
              >
                <span aria-hidden className={`suit-watermark ${colorCls}`}>{suit}</span>
                <span aria-hidden className={`suit-corner suit-corner-tl ${colorCls}`}>{suit}</span>
                <span aria-hidden className={`suit-corner suit-corner-br ${colorCls}`}>{suit}</span>
                <div className="flex h-full flex-col p-6 pt-12">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${borderCls} ${colorCls}`}>
                      <CategoryIcon className="h-3 w-3" />
                      {labels.categories[bp.category] ?? bp.category}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-rpm-highlight-med/40 bg-rpm-base/60 px-2.5 py-0.5 text-[10px] text-rpm-muted">
                      <Clock className="h-3 w-3" />
                      {bp.scheduleHuman}
                    </span>
                  </div>

                  <h3 className="font-display text-lg text-rpm-text">{bp.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-rpm-subtle">{bp.description}</p>

                  {targets.length > 0 && (
                    <div className="mt-3">
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-rpm-muted">{labels.delivery}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {targets.map((target) => (
                          <span key={target} className="rounded bg-rpm-base/70 px-2 py-0.5 text-[10px] text-rpm-subtle">
                            {prettyTarget(target, labels)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex-1 space-y-3">
                    <div>
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-rpm-muted">{labels.scheduleLabel}</p>
                      <p className="text-xs text-rpm-subtle">{bp.scheduleHuman}</p>
                      <code className="mt-1 block truncate font-mono text-[10px] text-rpm-muted" title={bp.schedule}>{bp.schedule}</code>
                    </div>
                    <div>
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-rpm-muted">{labels.commandLabel}</p>
                        <button
                          type="button"
                          onClick={() => void copyCommand(bp)}
                          aria-label={labels.copy}
                          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-rpm-highlight-med/40 bg-rpm-base/70 px-1.5 py-0.5 text-[10px] text-rpm-muted transition hover:border-rpm-iris hover:text-rpm-iris"
                        >
                          {isCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          {isCopied ? labels.copied : labels.copy}
                        </button>
                      </div>
                      <pre
                        title={bp.command}
                        className="max-h-24 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-rpm-highlight-med/40 bg-rpm-base/80 px-3 py-2 font-mono text-[11px] leading-relaxed text-rpm-subtle"
                      >
                        <Terminal className="mr-1 inline h-3 w-3 align-[-1px] text-rpm-muted" />
                        {bp.command}
                      </pre>
                    </div>
                  </div>

                  {bp.appUrl && (
                    <a
                      href={bp.appUrl}
                      className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full border border-rpm-highlight-med/50 bg-rpm-surface/60 px-4 py-2 text-xs font-medium text-rpm-text transition hover:border-rpm-iris hover:text-rpm-iris"
                    >
                      {labels.openInAlice}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
