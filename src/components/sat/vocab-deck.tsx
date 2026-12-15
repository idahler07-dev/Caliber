"use client";
/*
 * Words in Context flashcards in the Quiet kit (design/SAT-SUITE-PLAN.md), after Anki and Quizlet:
 * a summary strip with one split bar, a quiet filter row, one large card that fades between its
 * sides, and two grading buttons under it. Key caps for Space and the arrows on laptop.
 */
import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Kbd, NativeSelect, Segmented } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/feedback";
import { ArrowLeft, ArrowRight, Cards, Check, Shuffle } from "@/components/ui/icons";
import { SAT_VOCAB_DECK, type VocabCategory, type VocabCard } from "@/lib/sat/vocab";
import { cn } from "@/lib/utils";
import { FilterField, ToolButton } from "./parts";

const VOCAB_KEY = "caliber:sat:vocab";
const EASE = [0.16, 1, 0.3, 1] as const;

type MasteryMap = Record<string, "mastered" | "learning">;
type StatusFilter = "all" | "learning" | "mastered";

const CATEGORIES: VocabCategory[] = ["Academic", "Contrast & Logic", "Tone & Attitude", "Research & Evidence"];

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

/* The sentence with the card's word (or its form, like "refuted") set in ink and medium weight. */
function Context({ card }: { card: VocabCard }) {
  const stem = card.word.toLowerCase().slice(0, Math.max(4, card.word.length - 2));
  const parts = card.contextSentence.split(/(\s+)/);
  return (
    <>
      {parts.map((p, k) =>
        p.toLowerCase().replace(/^[^a-z]+/, "").startsWith(stem) ? (
          <span key={k} className="font-medium text-ink underline decoration-ink/25 decoration-[1.5px] underline-offset-4">
            {p}
          </span>
        ) : (
          <React.Fragment key={k}>{p}</React.Fragment>
        ),
      )}
    </>
  );
}

export function VocabDeck() {
  const [mastery, setMastery] = React.useState<MasteryMap>({});
  const [category, setCategory] = React.useState<"" | VocabCategory>("");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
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
        if (category && c.category !== category) return false;
        if (statusFilter === "learning" && mastery[c.id] !== "learning") return false;
        if (statusFilter === "mastered" && mastery[c.id] !== "mastered") return false;
        return true;
      });
  }, [order, category, statusFilter, mastery]);

  React.useEffect(() => {
    setIdx(0);
    setFlipped(false);
  }, [category, statusFilter]);

  const safeIdx = cards.length ? Math.min(idx, cards.length - 1) : 0;
  const card = cards[safeIdx] ?? null;
  const total = SAT_VOCAB_DECK.length;
  const masteredCount = SAT_VOCAB_DECK.filter((c) => mastery[c.id] === "mastered").length;
  const learningCount = SAT_VOCAB_DECK.filter((c) => mastery[c.id] === "learning").length;
  const newCount = total - masteredCount - learningCount;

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
      const el = e.target instanceof HTMLElement ? e.target : null;
      // Leave keys alone on fields and on other buttons; the card itself takes Space.
      if (el?.closest("input, textarea, select, [contenteditable=true]")) return;
      if (el?.closest("button, a, [role=radio]") && !el.closest("[data-vocab-card]")) return;
      // On the card, Space and Enter are the button's own click; flip only once.
      if (e.code === "Space" && el?.closest("[data-vocab-card]")) return;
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
    // When a filter would hide this card now, the list shifts on its own; otherwise move on.
    const leaves = (statusFilter === "learning" && state === "mastered") || (statusFilter === "mastered" && state === "learning");
    if (!leaves && cards.length > 1) next();
    else setFlipped(false);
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

  const share = (v: number) => `${(v / total) * 100}%`;

  return (
    <div className="space-y-4">
      {/* Summary strip: three figures over one split bar */}
      <section aria-label="Your progress" className="space-y-4 rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_var(--border)] max-sm:p-4">
        <dl className="grid grid-cols-3 divide-x">
          {[
            ["Mastered", masteredCount, "bg-ink"],
            ["Still learning", learningCount, "bg-muted-foreground"],
            ["Not started", newCount, "bg-track shadow-[inset_0_0_0_1px_var(--input)]"],
          ].map(([label, v, tone], k) => (
            <div key={label as string} className={cn("flex min-w-0 flex-col gap-0.5", k > 0 && "pl-4 max-sm:pl-3")}>
              <dt className="flex items-center gap-1.5 truncate text-label text-muted-foreground">
                <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", tone as string)} />
                {label}
              </dt>
              <dd className="text-[22px] font-medium tracking-[-.02em] text-ink tabular-nums" data-testid={k === 0 ? "vocab-mastered" : undefined}>
                {v}
              </dd>
            </div>
          ))}
        </dl>
        <div
          role="img"
          aria-label={`${masteredCount} mastered, ${learningCount} still learning, ${newCount} not started, of ${total} words`}
          className="flex h-1.5 gap-[2px] overflow-hidden rounded-full bg-track"
        >
          <span className="h-full rounded-full bg-ink transition-[width] duration-500 ease-out" style={{ width: share(masteredCount) }} />
          <span className="h-full rounded-full bg-muted-foreground transition-[width] duration-500 ease-out" style={{ width: share(learningCount) }} />
        </div>
      </section>

      {/* Filter row */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-end gap-3">
          <FilterField id="v-topic" label="Topic" className="w-[220px] max-sm:w-full">
            <NativeSelect id="v-topic" value={category} onChange={(e) => setCategory(e.target.value as "" | VocabCategory)}>
              <option value="">All topics</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c.replace("&", "and")}
                </option>
              ))}
            </NativeSelect>
          </FilterField>
          <Segmented<StatusFilter>
            label="Show cards"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All" },
              { value: "learning", label: "Learning" },
              { value: "mastered", label: "Mastered" },
            ]}
          />
        </div>
        <ToolButton icon={Shuffle} label="Shuffle the deck" onClick={shuffleDeck} />
      </div>

      {!card ? (
        <div className="rounded-[20px] bg-white shadow-[0_0_0_1px_var(--border)]">
          <EmptyState
            icon={Cards}
            title={statusFilter === "mastered" ? "No mastered words yet" : statusFilter === "learning" ? "Nothing marked to practise" : "No cards here"}
            line={statusFilter === "mastered" ? "Mark a word Got it and it moves here." : "Words you mark Still learning gather here for another look."}
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setStatusFilter("all");
                  setCategory("");
                }}
              >
                Show all cards
              </Button>
            }
          />
        </div>
      ) : (
        <div className="space-y-4">
          <button
            type="button"
            data-testid="vocab-card"
            data-vocab-card
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? `${card.word}: ${card.definition}. Press to see the word only` : `${card.word}. Press to see the meaning`}
            className="relative flex min-h-[300px] w-full cursor-pointer flex-col rounded-[20px] bg-white p-6 text-left shadow-[0_0_0_1px_var(--border)] outline-2 outline-offset-2 outline-transparent transition-[box-shadow,transform] duration-200 ease-out hover:shadow-[0_0_0_1px_rgba(23,23,23,.08),var(--sh-md)] focus-visible:outline-ring active:scale-[.995] max-sm:min-h-[280px] max-sm:p-5"
          >
            <span className="flex w-full items-center justify-between gap-3 text-label text-muted-foreground tabular-nums">
              <span className="truncate">{card.category.replace("&", "and")}</span>
              <span className="shrink-0">
                {safeIdx + 1} of {cards.length}
              </span>
            </span>

            <AnimatePresence mode="wait" initial={false}>
              {!flipped ? (
                <motion.span
                  key="front"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: EASE }}
                  className="flex flex-1 flex-col items-center justify-center py-8 text-center"
                >
                  <span className="text-[40px] leading-[44px] font-medium tracking-[-.035em] text-ink max-sm:text-[34px] max-sm:leading-10">{card.word}</span>
                  <span className="mt-2 text-sm text-muted-foreground">{card.partOfSpeech}</span>
                </motion.span>
              ) : (
                <motion.span
                  key="back"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: EASE }}
                  className="flex flex-1 flex-col justify-center gap-4 py-6"
                >
                  <span className="block">
                    <span className="text-title font-semibold tracking-[-.015em] text-ink">{card.word}</span>
                    <span className="ml-2 text-sm text-muted-foreground">{card.partOfSpeech}</span>
                  </span>
                  <span className="block text-lead text-ink">{card.definition}</span>
                  <span className="block border-l-2 border-input pl-4 text-body leading-[26px] text-ink-2">
                    <Context card={card} />
                  </span>
                  <span className="block text-label text-muted-foreground">Also: {card.synonyms.join(", ")}</span>
                </motion.span>
              )}
            </AnimatePresence>

            <span className="flex w-full items-center justify-center gap-1.5 text-label text-muted-foreground">
              <span className="max-sm:hidden">
                Press <Kbd>Space</Kbd> to {flipped ? "see the word" : "see the meaning"}
              </span>
              <span className="sm:hidden">{flipped ? "Tap to see the word" : "Tap to see the meaning"}</span>
            </span>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              <ToolButton icon={ArrowLeft} label="Previous card" onClick={prev} />
              <ToolButton icon={ArrowRight} label="Next card" onClick={next} />
              <span className="ml-2 flex items-center gap-1 text-label text-muted-foreground max-sm:hidden">
                <Kbd>←</Kbd>
                <Kbd>→</Kbd>
                to move
              </span>
            </div>
            <div className="flex gap-2 max-sm:w-full">
              <Button
                type="button"
                variant="secondary"
                onClick={() => mark("learning")}
                aria-pressed={mastery[card.id] === "learning"}
                className={cn("max-sm:flex-1", mastery[card.id] === "learning" && "bg-soft")}
              >
                Still learning
              </Button>
              <Button type="button" onClick={() => mark("mastered")} aria-pressed={mastery[card.id] === "mastered"} className="max-sm:flex-1">
                <Check aria-hidden="true" />
                Got it
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
