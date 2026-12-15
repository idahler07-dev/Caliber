"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/controls";
import { ArrowLeft, ArrowRight, CheckCircle, RotateCcw } from "@/components/ui/icons";
import { SAT_VOCAB_DECK, type VocabCategory } from "@/lib/sat/vocab";
import { cn } from "@/lib/utils";

const VOCAB_KEY = "caliber:sat:vocab";

type MasteryMap = Record<string, "mastered" | "learning">;

const CATEGORIES: ("All" | VocabCategory)[] = [
  "All",
  "Academic",
  "Contrast & Logic",
  "Tone & Attitude",
  "Research & Evidence",
];

function loadMastery(): MasteryMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(VOCAB_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as MasteryMap) : {};
  } catch {
    return {};
  }
}

function saveMastery(map: MasteryMap) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(VOCAB_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors in private mode.
  }
}

export function VocabDeck() {
  const [mastery, setMastery] = React.useState<MasteryMap>({});
  const [category, setCategory] = React.useState<"All" | VocabCategory>("All");
  const [statusFilter, setStatusFilter] = React.useState<"all" | "learning" | "mastered">("all");
  const [order, setOrder] = React.useState(() => SAT_VOCAB_DECK.map((c) => c.id));
  const [idx, setIdx] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);

  React.useEffect(() => {
    setMastery(loadMastery());
  }, []);

  const cards = React.useMemo(() => {
    const byId = new Map(SAT_VOCAB_DECK.map((c) => [c.id, c]));
    return order
      .map((id) => byId.get(id)!)
      .filter((c) => {
        if (category !== "All" && c.category !== category) return false;
        const st = mastery[c.id] === "mastered" ? "mastered" : "learning";
        if (statusFilter === "learning" && st !== "learning") return false;
        if (statusFilter === "mastered" && st !== "mastered") return false;
        return true;
      });
  }, [order, category, statusFilter, mastery]);

  React.useEffect(() => {
    setIdx(0);
    setFlipped(false);
  }, [category, statusFilter]);

  const card = cards[idx] ?? cards[0] ?? null;
  const masteredCount = React.useMemo(
    () => SAT_VOCAB_DECK.filter((c) => mastery[c.id] === "mastered").length,
    [mastery],
  );

  const prev = React.useCallback(() => {
    if (cards.length === 0) return;
    setIdx((i) => (i - 1 + cards.length) % cards.length);
    setFlipped(false);
  }, [cards.length]);

  const next = React.useCallback(() => {
    if (cards.length === 0) return;
    setIdx((i) => (i + 1) % cards.length);
    setFlipped(false);
  }, [cards.length]);

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  function mark(state: "mastered" | "learning") {
    if (!card) return;
    const nextMap = { ...mastery, [card.id]: state };
    setMastery(nextMap);
    saveMastery(nextMap);
    if (cards.length > 1) next();
  }

  function shuffleDeck() {
    const copy = [...order];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setOrder(copy);
    setIdx(0);
    setFlipped(false);
  }

  const masteryPct = Math.round((masteredCount / SAT_VOCAB_DECK.length) * 100);

  return (
    <div className="space-y-6">
      <Card className="gap-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-ink tabular-nums">
            Mastered {masteredCount} of {SAT_VOCAB_DECK.length} words ({masteryPct}%)
          </p>
          <Button type="button" variant="secondary" size="sm" onClick={shuffleDeck}>
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Shuffle deck
          </Button>
        </div>
        <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-track">
          <div className="h-full rounded-full bg-cal-strong transition-all duration-300" style={{ width: `${masteryPct}%` }} />
        </div>
      </Card>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Vocab category">
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              type="button"
              size="sm"
              variant={category === cat ? "default" : "secondary"}
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
            >
              {cat}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Mastery filter">
          {(["all", "learning", "mastered"] as const).map((st) => (
            <Button
              key={st}
              type="button"
              size="sm"
              variant={statusFilter === st ? "default" : "ghost"}
              onClick={() => setStatusFilter(st)}
              aria-pressed={statusFilter === st}
            >
              {st === "all" ? "All cards" : st === "learning" ? "Still learning" : "Mastered"}
            </Button>
          ))}
        </div>
      </div>

      {!card ? (
        <Card className="gap-3 p-6 text-center">
          <p className="text-sm text-ink-2">No cards in this filter yet.</p>
          <div>
            <Button type="button" variant="secondary" onClick={() => setStatusFilter("all")}>
              Show all cards
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          <button
            type="button"
            data-testid="vocab-card"
            onClick={() => setFlipped((f) => !f)}
            className={cn(
              "flex min-h-[260px] w-full cursor-pointer flex-col justify-between rounded-[20px] bg-white p-6 text-left shadow-[0_0_0_1px_var(--border)] outline-2 outline-offset-2 outline-transparent transition-colors hover:bg-subtle/40 focus-visible:outline-ring",
            )}
          >
            <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
              <span>{card.category} · {card.partOfSpeech}</span>
              <span>
                Card {idx + 1} of {cards.length} · {mastery[card.id] === "mastered" ? "Mastered" : "Learning"}
              </span>
            </div>

            {!flipped ? (
              <div className="my-8 w-full text-center">
                <p className="text-3xl font-semibold tracking-tight text-ink">{card.word}</p>
                <p className="mt-2 text-xs text-muted-foreground">Click or press Space to reveal meaning &amp; SAT context</p>
              </div>
            ) : (
              <div className="my-4 w-full space-y-3">
                <p className="text-xl font-semibold text-ink">{card.word}</p>
                <p className="text-base text-ink">{card.definition}</p>
                <p className="rounded-xl bg-subtle p-3 text-sm leading-relaxed text-ink-2">
                  &ldquo;{card.contextSentence}&rdquo;
                </p>
                <p className="text-xs text-muted-foreground">
                  Synonyms: {card.synonyms.join(", ")}
                </p>
              </div>
            )}

            <p className="w-full text-center text-xs text-muted-foreground">
              Shortcuts: Space flip · Left / Right navigate
            </p>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <Button type="button" variant="secondary" onClick={prev}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                Previous
              </Button>
              <Button type="button" variant="secondary" onClick={next}>
                Next
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="secondary" onClick={() => mark("learning")}>
                Need practice
              </Button>
              <Button type="button" onClick={() => mark("mastered")}>
                <CheckCircle className="size-4" aria-hidden="true" />
                Mark mastered
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
