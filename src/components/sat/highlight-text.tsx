"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

import { addMark, type Mark } from "@/lib/sat/marks";

export type { Mark };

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
  const timerRef = React.useRef<number | null>(null);
  const activeRef = React.useRef(active);
  activeRef.current = active;
  const marksRef = React.useRef(marks);
  marksRef.current = marks;
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;
  const textLenRef = React.useRef(text.length);
  textLenRef.current = text.length;

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const capture = React.useCallback(() => {
    const el = ref.current;
    const sel = window.getSelection();
    if (!activeRef.current || !el || !sel || sel.rangeCount === 0 || sel.isCollapsed) return;
    const r = sel.getRangeAt(0);
    if (!el.contains(r.startContainer) || !el.contains(r.endContainer)) return;
    const pre = document.createRange();
    pre.selectNodeContents(el);
    pre.setEnd(r.startContainer, r.startOffset);
    const start = pre.toString().length;
    const end = Math.min(textLenRef.current, start + r.toString().length);
    if (end > start) onChangeRef.current(addMark(marksRef.current, [start, end]));
    sel.removeAllRanges();
  }, []);

  const scheduleCapture = React.useCallback(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      capture();
    }, 0);
  }, [capture]);

  const parts: React.ReactNode[] = [];
  let at = 0;
  marks.forEach(([s, e], i) => {
    if (s > at) parts.push(text.slice(at, s));
    parts.push(
      <mark
        key={i}
        data-hl=""
        onClick={
          active
            ? () => {
                if (timerRef.current !== null) {
                  window.clearTimeout(timerRef.current);
                  timerRef.current = null;
                }
                window.getSelection()?.removeAllRanges();
                onChangeRef.current(marksRef.current.filter((_, k) => k !== i));
              }
            : undefined
        }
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
      onPointerUp={scheduleCapture}
      onKeyUp={(e) => {
        if (e.shiftKey) capture();
      }}
      className={cn(className, active && "cursor-text selection:bg-[#fde68a]")}
    >
      {parts}
    </p>
  );
}
