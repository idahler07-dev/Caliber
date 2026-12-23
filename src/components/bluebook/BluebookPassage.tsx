"use client";

/*
 * Passage highlighter and notes for /mock (overhaul pass 4). Selections are stored as character
 * offsets into the plain passage text (never by mutating the DOM), so marks survive re-renders and
 * reloads. Yellow, pink and blue highlights, underline, and one note per mark. All styles are bb-
 * prefixed in bluebook.css; nothing here touches Caliber's own classes.
 */
import * as React from "react";

import { placeAnnotation, snapToWords, type Annotation, type HlStyle } from "./annotations";
import { MathText } from "@/components/sat/math-text";
import { isRichSatHtml } from "@/lib/sat/rich-html";

export { placeAnnotation, type Annotation, type HlStyle };

const STYLES: { id: HlStyle; label: string }[] = [
  { id: "yellow", label: "Yellow highlight" },
  { id: "pink", label: "Pink highlight" },
  { id: "blue", label: "Blue highlight" },
  { id: "underline", label: "Underline" },
];

/** Offsets of the current selection inside `root`, or null when it is empty or outside. */
function selectionOffsets(root: HTMLElement): { start: number; end: number; rect: DOMRect } | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
  const r = sel.getRangeAt(0);
  if (!root.contains(r.startContainer) || !root.contains(r.endContainer)) return null;
  const pre = document.createRange();
  pre.selectNodeContents(root);
  pre.setEnd(r.startContainer, r.startOffset);
  const start = pre.toString().length;
  const end = start + r.toString().length;
  if (end <= start) return null;
  return { ...snapToWords(root.textContent ?? "", start, end), rect: r.getBoundingClientRect() };
}



export function BluebookPassage({
  text,
  annotations,
  active,
  onChange,
}: {
  text: string;
  annotations: Annotation[];
  active: boolean;
  onChange: (next: Annotation[]) => void;
}) {
  const root = React.useRef<HTMLDivElement>(null);
  const wrap = React.useRef<HTMLDivElement>(null);
  const [pending, setPending] = React.useState<{ start: number; end: number; x: number; y: number } | null>(null);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState("");

  const toolbarAt = (rect: DOMRect) => {
    const box = wrap.current!.getBoundingClientRect();
    return { x: rect.left - box.left + rect.width / 2, y: rect.top - box.top };
  };

  function capture() {
    if (!active || !root.current) return;
    const o = selectionOffsets(root.current);
    if (!o) return;
    setOpenId(null);
    setPending({ start: o.start, end: o.end, ...toolbarAt(o.rect) });
  }

  function apply(style: HlStyle) {
    if (!pending) return;
    const id = `a${Date.now().toString(36)}`;
    onChange(placeAnnotation(annotations, { id, start: pending.start, end: pending.end, style }));
    window.getSelection()?.removeAllRanges();
    setPending(null);
    return id;
  }

  function openMark(a: Annotation, el: HTMLElement) {
    if (!active) return;
    setPending(null);
    setOpenId(a.id);
    setDraft(a.note ?? "");
    const p = toolbarAt(el.getBoundingClientRect());
    setNoteAt(p);
  }
  const [noteAt, setNoteAt] = React.useState({ x: 0, y: 0 });
  const open = annotations.find((a) => a.id === openId) ?? null;

  const isRich = isRichSatHtml(text);
  React.useEffect(() => {
    if (isRich) {
      setPending(null);
      setOpenId(null);
    }
  }, [isRich]);

  if (isRich) {
    return (
      <div className="bb-passage-wrap" ref={wrap}>
        <MathText as="div" className="bb-passage-body sat-rich" text={text} />
      </div>
    );
  }

  /* One block per line so notes lists render as Bluebook's indented bullets. Every character of
     `text` (newlines included) stays in the DOM, so selection offsets still match the text. */
  const lines: React.ReactNode[] = [];
  let ls = 0;
  while (ls < text.length) {
    const nl = text.indexOf("\n", ls);
    const le = nl === -1 ? text.length : nl + 1;
    const bullet = /^\s*[•·–]\s/.test(text.slice(ls, le));
    const parts: React.ReactNode[] = [];
    let at = ls;
    for (const a of annotations) {
      const s0 = Math.max(a.start, ls);
      const e0 = Math.min(a.end, le);
      if (e0 <= s0) continue;
      if (s0 > at) parts.push(text.slice(at, s0));
      parts.push(
        <mark
          key={`${a.id}-${ls}`}
          className={`bb-hl bb-hl-${a.style}${a.note ? " has-note" : ""}`}
          data-hl={a.style}
          onClick={(e) => openMark(a, e.currentTarget)}
        >
          {text.slice(s0, e0)}
        </mark>,
      );
      at = e0;
    }
    if (at < le) parts.push(text.slice(at, le));
    if (bullet && typeof parts[0] === "string") {
      const first = parts[0] as string;
      const m = /^(\s*[•·–]\s)/.exec(first);
      if (m) parts.splice(0, 1, <span key="dot" className="bb-li-dot">{m[1]}</span>, first.slice(m[1].length));
    }
    lines.push(
      <div key={ls} className={bullet ? "bb-li" : "bb-line"}>
        {parts}
      </div>,
    );
    ls = le;
  }

  return (
    <div ref={wrap} className="bb-annot-wrap">
      <div
        ref={root}
        className={`bb-passage${active ? " is-annotating" : ""}`}
        data-testid="bb-passage"
        onPointerUp={() => window.setTimeout(capture, 0)}
        onKeyUp={(e) => e.shiftKey && capture()}
      >
        {lines}
      </div>

      {pending ? (
        <div className="bb-hl-toolbar" role="toolbar" aria-label="Annotate selection" style={{ left: pending.x, top: pending.y }}>
          {STYLES.map((s) => (
            <button key={s.id} type="button" className={`bb-hl-swatch bb-hl-swatch-${s.id}`} aria-label={s.label} onClick={() => apply(s.id)} />
          ))}
          <button
            type="button"
            className="bb-hl-note-btn"
            onClick={() => {
              const id = apply("yellow");
              if (id) {
                setOpenId(id);
                setDraft("");
                setNoteAt({ x: pending.x, y: pending.y });
              }
            }}
          >
            Note
          </button>
        </div>
      ) : null}

      {open ? (
        <div className="bb-note-pop" role="dialog" aria-label="Note" style={{ left: noteAt.x, top: noteAt.y }}>
          <div className="bb-note-styles">
            {STYLES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-label={s.label}
                aria-pressed={open.style === s.id}
                className={`bb-hl-swatch bb-hl-swatch-${s.id}`}
                onClick={() => onChange(annotations.map((a) => (a.id === open.id ? { ...a, style: s.id } : a)))}
              />
            ))}
          </div>
          <textarea
            className="bb-note-input"
            aria-label="Note text"
            placeholder="Add a note"
            value={draft}
            maxLength={500}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="bb-note-actions">
            <button
              type="button"
              className="bb-note-delete"
              onClick={() => {
                onChange(annotations.filter((a) => a.id !== open.id));
                setOpenId(null);
              }}
            >
              Delete
            </button>
            <button
              type="button"
              className="bb-note-save"
              onClick={() => {
                onChange(annotations.map((a) => (a.id === open.id ? { ...a, note: draft.trim() || undefined } : a)));
                setOpenId(null);
              }}
            >
              Save
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
