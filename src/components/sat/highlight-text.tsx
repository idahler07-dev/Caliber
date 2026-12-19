"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type Mark = [start: number, end: number];

/** Adds a range and merges any it touches, so marks never overlap. */
export function addMark(marks: Mark[], next: Mark): Mark[] {
  const all = [...marks, next].sort((a, b) => a[0] - b[0]);
  const out: Mark[] = [];
  for (const m of all) {
    const last = out[out.length - 1];
    if (last && m[0] <= last[1]) last[1] = Math.max(last[1], m[1]);
    else out.push([m[0], m[1]]);
  }
  return out;
}

/*
 * Text you can highlight, as in Bluebook: with the highlighter on, select words
 * and they turn yellow; tap a highlight to remove it. Offsets are counted on the
 * plain text, so marks survive re-renders.
 */
export function HighlightText({
  text,
  marks,
  active,
  onChange,
  className,
  testId,
}: {
  text: string;
  marks: Mark[];
  active: boolean;
  onChange: (marks: Mark[]) => void;
  className?: string;
  testId?: string;
}) {
  const ref = React.useRef<HTMLParagraphElement>(null);

  const capture = React.useCallback(() => {
    const el = ref.current;
    const sel = window.getSelection();
    if (!active || !el || !sel || sel.rangeCount === 0 || sel.isCollapsed) return;
    const r = sel.getRangeAt(0);
    if (!el.contains(r.startContainer) || !el.contains(r.endContainer)) return;
    const pre = document.createRange();
    pre.selectNodeContents(el);
    pre.setEnd(r.startContainer, r.startOffset);
    const start = pre.toString().length;
    const end = Math.min(text.length, start + r.toString().length);
    if (end > start) onChange(addMark(marks, [start, end]));
    sel.removeAllRanges();
  }, [active, marks, onChange, text.length]);

  const parts: React.ReactNode[] = [];
  let at = 0;
  marks.forEach(([s, e], i) => {
    if (s > at) parts.push(text.slice(at, s));
    parts.push(
      <mark
        key={i}
        data-hl=""
        onClick={active ? () => onChange(marks.filter((_, k) => k !== i)) : undefined}
        className={cn("rounded-[2px] bg-[#fde68a] text-ink [box-decoration-break:clone]", active && "cursor-pointer hover:bg-[#fcd34d]")}
      >
        {text.slice(s, e)}
      </mark>,
    );
    at = e;
  });
  if (at < text.length) parts.push(text.slice(at));

  return (
    <p
      ref={ref}
      data-testid={testId}
      onPointerUp={() => window.setTimeout(capture, 0)}
      onKeyUp={(e) => {
        if (e.shiftKey) capture();
      }}
      className={cn(className, active && "cursor-text selection:bg-[#fde68a]")}
    >
      {parts}
    </p>
  );
}
