import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ImageOff } from "lucide-react";
import { AliceIcon } from "./icons/AliceIcon";
import type { AliceIconName } from "./icons/alice-icons";

export interface ShowcaseTab {
  id: "demo" | "tui" | "dashboard" | "kanban";
  label: string;
  caption: string;
  src: string;
  /** Static fallback shown when the visitor asks for reduced motion. */
  poster?: string;
  alt: string;
  href: string;
}

interface ShowcaseProps {
  badge: string;
  title: string;
  subtitle: string;
  tabs: ShowcaseTab[];
  cta: string;
  fallback: string;
}

const tabIcons: Record<ShowcaseTab["id"], AliceIconName> = {
  demo: "play",
  tui: "terminal",
  dashboard: "mirror",
  kanban: "cards",
};

function FallbackPreview({ id, label }: { id: ShowcaseTab["id"]; label: string }) {
  return (
    <div className="flex aspect-[16/10] w-full flex-col overflow-hidden rounded-xl border border-rpm-highlight-med/40 bg-rpm-base/90">
      <div className="flex items-center gap-2 border-b border-rpm-highlight-low/60 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-rpm-love/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-rpm-gold/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-rpm-pine/70" />
        <span className="ml-2 text-[10px] uppercase tracking-widest text-rpm-muted">{label}</span>
      </div>

      {(id === "demo" || id === "tui") && (
        <div className="flex-1 space-y-2 p-5 font-mono text-[11px] leading-relaxed text-rpm-subtle sm:text-xs">
          <p><span className="text-rpm-foam">alice</span> <span className="text-rpm-muted">&gt;</span> review the failing tests and open a PR</p>
          <p className="text-rpm-muted">┊ terminal · pytest -q</p>
          <p className="text-rpm-muted">┊ read_file · tests/test_gateway.py</p>
          <p className="text-rpm-muted">┊ patch · 3 files changed</p>
          <p className="text-rpm-text">All 42 tests pass. PR draft opened on Stuko0/alice-agent.</p>
          <p className="text-rpm-iris">♥ memory saved · gateway pytest/quirk</p>
        </div>
      )}

      {id === "dashboard" && (
        <div className="grid flex-1 grid-cols-3 gap-3 p-5">
          <div className="col-span-2 rounded-lg border border-rpm-highlight-med/40 bg-rpm-surface/70 p-3">
            <div className="mb-2 h-2 w-24 rounded bg-rpm-iris/40" />
            <div className="space-y-1.5">
              <div className="h-2 w-full rounded bg-rpm-highlight-med/60" />
              <div className="h-2 w-5/6 rounded bg-rpm-highlight-med/50" />
              <div className="h-2 w-2/3 rounded bg-rpm-highlight-med/40" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="h-16 rounded-lg border border-rpm-highlight-med/40 bg-rpm-surface/70" />
            <div className="h-16 rounded-lg border border-rpm-highlight-med/40 bg-rpm-surface/70" />
          </div>
        </div>
      )}

      {id === "kanban" && (
        <div className="grid flex-1 grid-cols-3 gap-2 p-4">
          {["backlog", "doing", "done"].map((col) => (
            <div key={col} className="rounded-lg border border-rpm-highlight-med/40 bg-rpm-surface/50 p-2">
              <div className="mb-2 text-[9px] uppercase tracking-widest text-rpm-muted">{col}</div>
              <div className="space-y-1.5">
                <div className="h-8 rounded bg-rpm-highlight-med/40" />
                <div className="h-8 rounded bg-rpm-highlight-med/30" />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-1.5 border-t border-rpm-highlight-low/60 px-4 py-2 text-[10px] text-rpm-muted">
        <ImageOff className="h-3 w-3" />
        {label}
      </div>
    </div>
  );
}

export function Showcase({ badge, title, subtitle, tabs, cta, fallback }: ShowcaseProps) {
  const [active, setActive] = useState<ShowcaseTab["id"]>(tabs[0]?.id ?? "tui");
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const imageRef = useRef<HTMLImageElement>(null);

  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

  useEffect(() => {
    const image = imageRef.current;
    // A missing asset can finish failing before hydration attaches onError.
    if (image && image.complete && image.naturalWidth === 0) {
      setFailed((prev) => (prev[active] ? prev : { ...prev, [active]: true }));
    }
  }, [active]);

  if (!current) return null;

  const icon = tabIcons[current.id];

  return (
    <section id="showcase" className="relative overflow-hidden bg-rpm-surface/20 py-12">
      <div className="fabric-pattern" />
      <div className="section-vignette" />

      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-6 text-center">
          <div className="header-ornate">
            <span aria-hidden className="suit-spade">♠</span>
            <span className="line" style={{ background: "linear-gradient(90deg, var(--color-rpm-foam), transparent)" }} />
            <span aria-hidden className="suit-heart">♥</span>
            <span className="line" style={{ background: "linear-gradient(90deg, var(--color-rpm-foam), transparent)" }} />
            <span aria-hidden className="suit-spade">♠</span>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-rpm-foam/30 bg-rpm-foam/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-rpm-text">
            <AliceIcon name="terminal" className="h-4 w-4" />
            {badge}
          </span>
          <h2 className="mt-5 font-display text-3xl text-rpm-text sm:text-4xl text-balance">{title}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-rpm-muted">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {tabs.map((tab) => {
            const isActive = tab.id === active;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActive(tab.id)}
                aria-pressed={isActive}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition ${
                  isActive
                    ? "border-rpm-rose bg-rpm-rose text-rpm-base"
                    : "border-rpm-highlight-med/40 bg-rpm-surface/40 text-rpm-subtle hover:border-rpm-iris/40 hover:text-rpm-text"
                }`}
              >
                <AliceIcon name={tabIcons[tab.id]} className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 space-y-6">
          <motion.div
            layout
            className="card-alice border-suit-spade bg-suit-spade"
          >
            <span aria-hidden className="suit-watermark suit-spade">♠</span>
            <div className="p-4 pt-12">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3 }}
                >
                  {failed[current.id] ? (
                    <FallbackPreview id={current.id} label={fallback} />
                  ) : (
                    <picture>
                      {current.id === "demo" && current.poster ? (
                        <>
                          <source media="(max-width: 640px)" srcSet={current.poster} />
                          <source media="(prefers-reduced-motion: reduce)" srcSet={current.poster} />
                        </>
                      ) : null}
                      <img
                        ref={imageRef}
                        src={current.src}
                        alt={current.alt}
                        width="1200"
                        height="750"
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                        onError={() => setFailed((prev) => ({ ...prev, [current.id]: true }))}
                        className="w-full rounded-xl border border-rpm-highlight-med/40 bg-rpm-base object-contain"
                      />
                    </picture>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>

          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-rpm-love/30 bg-rpm-love/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-rpm-love">
                <AliceIcon name={icon} className="h-4 w-4" />
                {current.label}
              </div>
              <h3 className="font-display text-2xl text-rpm-text text-balance">{current.label}</h3>
              <p className="text-base leading-relaxed text-rpm-subtle">{current.caption}</p>
            </div>
            <a
              href={current.href}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-rpm-rose px-5 py-2.5 text-sm font-medium text-rpm-base transition hover:bg-rpm-foam"
            >
              {cta} <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
