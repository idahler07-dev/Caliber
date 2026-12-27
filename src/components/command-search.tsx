"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog as D } from "radix-ui";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SearchLine as Search } from "@/components/ui/icons";
import { ToolTile } from "@/components/landing/tool-tile";
import { FREE_TOOLS, type ToolId } from "@/lib/free-tools";
import { cn } from "@/lib/utils";

type Hit = { href: string; label: string; line?: string; group: "Pages" | "Tools" | "Colleges"; tool?: ToolId };
type CollegeRow = { slug: string; name: string; shortName: string | null; city: string; state: string };

const PAGES: Hit[] = [
  { href: "/colleges/explore", label: "Colleges", line: "Explore and compare", group: "Pages" },
  { href: "/sat-prep", label: "SAT® prep", line: "Practice, tests and plan", group: "Pages" },
  { href: "/sign-in", label: "Sign in", group: "Pages" },
];
const TOOLS: Hit[] = FREE_TOOLS.map((t) => ({ href: t.href, label: t.label, line: t.line, group: "Tools", tool: t.id }));

let collegeCache: Promise<CollegeRow[]> | null = null;
function loadColleges() {
  collegeCache ??= fetch("/api/search/colleges")
    .then((r) => {
      if (!r.ok) throw new Error("search failed");
      return r.json();
    })
    .then((j: { colleges?: unknown }) => {
      if (!Array.isArray(j?.colleges)) throw new Error("invalid search response");
      return j.colleges as CollegeRow[];
    })
    .catch(() => {
      collegeCache = null;
      return [];
    });
  return collegeCache;
}

/* Lowercase and strip accents and punctuation, so "ut austin" finds "UT Austin". */
const norm = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ");

function score(hit: Hit, words: string[]) {
  const hay = norm(`${hit.label} ${hit.line ?? ""}`);
  let s = 0;
  for (const w of words) {
    const i = hay.indexOf(w);
    if (i < 0) return -1;
    s += i === 0 ? 3 : hay[i - 1] === " " ? 2 : 1;
  }
  return s;
}

/*
 * Search across pages, tools and colleges. Opens with Cmd+K or Ctrl+K anywhere,
 * or from the search button. Arrow keys move, Enter opens. Laptop: a centered
 * panel under the header. Phone: full width from the top, above the keyboard.
 */
export function CommandSearch({ className }: { className?: string }) {
  const router = useRouter();
  const still = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const [colleges, setColleges] = React.useState<Hit[]>([]);
  const listRef = React.useRef<HTMLDivElement>(null);
  const [mac, setMac] = React.useState(true);

  React.useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    setQ("");
    setActive(0);
    void loadColleges().then((rows) =>
      setColleges(
        rows.map((c) => ({
          href: `/colleges/${c.slug}`,
          label: c.name,
          line: [c.shortName, `${c.city}, ${c.state}`].filter(Boolean).join(" · "),
          group: "Colleges",
        })),
      ),
    );
  }, [open]);

  const words = norm(q).split(" ").filter(Boolean);
  const hits = React.useMemo(() => {
    if (!words.length) return [...TOOLS, ...PAGES];
    const scored = [...PAGES, ...TOOLS, ...colleges]
      .map((h) => ({ h, s: score(h, words) }))
      .filter((x) => x.s >= 0)
      .sort((a, b) => b.s - a.s);
    const order = { Tools: 0, Pages: 1, Colleges: 2 } as const;
    return scored
      .slice(0, 12)
      .map((x) => x.h)
      .sort((a, b) => order[a.group] - order[b.group]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, colleges]);

  React.useEffect(() => {
    listRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function go(h: Hit | undefined) {
    if (!h) return;
    setOpen(false);
    router.push(h.href);
  }

  let lastGroup = "";
  return (
    <D.Root open={open} onOpenChange={setOpen}>
      <D.Trigger
        aria-label="Search"
        aria-keyshortcuts="Meta+K Control+K"
        className={cn(
          "group inline-flex size-11 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm text-ink-2 outline-2 outline-offset-2 outline-transparent transition-colors hover:bg-soft hover:text-ink focus-visible:outline-ring lg:h-9 lg:w-auto lg:px-2.5",
          className,
        )}
      >
        <Search className="size-[18px]" aria-hidden="true" />
        <kbd className="hidden rounded-[6px] px-1.5 font-sans text-label text-muted-foreground shadow-[0_0_0_1px_var(--border)] lg:inline">{mac ? "⌘K" : "Ctrl K"}</kbd>
      </D.Trigger>
      <AnimatePresence>
        {open && (
          <D.Portal forceMount>
            <D.Overlay forceMount asChild>
              <motion.div
                className="fixed inset-0 z-[70] bg-ink/30"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.15 } }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
              />
            </D.Overlay>
            <D.Content forceMount asChild aria-describedby={undefined}>
              <motion.div
                data-testid="command-search"
                className="fixed inset-x-3 top-3 z-[70] flex max-h-[min(560px,calc(100dvh-24px))] flex-col overflow-hidden rounded-[18px] bg-white shadow-[0_0_0_1px_var(--border),var(--sh-lg)] outline-none md:top-[12vh] md:left-1/2 md:w-[600px] md:-translate-x-1/2"
                initial={{ opacity: 0, y: still ? 0 : -6, scale: still ? 1 : 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.16, ease: [0.16, 1, 0.3, 1] } }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
              >
                <D.Title className="sr-only">Search</D.Title>
                <div className="flex items-center gap-3 border-b px-4">
                  <Search className="size-[18px] shrink-0 text-muted-foreground" aria-hidden="true" />
                  <input
                    autoFocus
                    value={q}
                    onChange={(e) => {
                      setQ(e.target.value);
                      setActive(0);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        if (!hits.length) return;
                        setActive((a) => Math.min(hits.length - 1, a + 1));
                      } else if (e.key === "ArrowUp") {
                        e.preventDefault();
                        if (!hits.length) return;
                        setActive((a) => Math.max(0, a - 1));
                      } else if (e.key === "Enter") {
                        if (e.nativeEvent.isComposing) return;
                        e.preventDefault();
                        go(hits[active]);
                      }
                    }}
                    placeholder="Colleges, tools, pages"
                    aria-label="Search colleges, tools and pages"
                    role="combobox"
                    aria-expanded="true"
                    aria-controls="cmdk-list"
                    aria-activedescendant={hits[active] ? `cmdk-${active}` : undefined}
                    className="h-14 min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted-foreground"
                  />
                  <D.Close className="hidden cursor-pointer rounded-[6px] px-1.5 text-label text-muted-foreground shadow-[0_0_0_1px_var(--border)] md:inline">Esc</D.Close>
                </div>
                <div ref={listRef} id="cmdk-list" role="listbox" aria-label="Results" className="min-h-0 flex-1 overflow-y-auto p-2">
                  {hits.length === 0 ? (
                    <p className="px-3 py-8 text-center text-sm text-muted-foreground">No match for “{q.trim()}”</p>
                  ) : (
                    hits.map((h, i) => {
                      const head = h.group !== lastGroup ? h.group : null;
                      lastGroup = h.group;
                      return (
                        <React.Fragment key={h.href}>
                          {head ? <p className="px-3 pt-3 pb-1.5 text-label font-medium text-muted-foreground first:pt-1" role="presentation">{head}</p> : null}
                          <div
                            id={`cmdk-${i}`}
                            data-i={i}
                            role="option"
                            aria-selected={i === active}
                            onPointerMove={() => setActive(i)}
                            onClick={() => go(h)}
                            className={cn("flex min-h-12 cursor-pointer items-center gap-3 rounded-[12px] px-3 py-1.5", i === active && "bg-subtle")}
                          >
                            {h.tool ? <ToolTile id={h.tool} size="sm" /> : null}
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-semibold text-ink">{h.label}</span>
                              {h.line ? <span className="block truncate text-label text-muted-foreground">{h.line}</span> : null}
                            </span>
                          </div>
                        </React.Fragment>
                      );
                    })
                  )}
                </div>
              </motion.div>
            </D.Content>
          </D.Portal>
        )}
      </AnimatePresence>
    </D.Root>
  );
}
