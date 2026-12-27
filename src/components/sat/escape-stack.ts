"use client";

import * as React from "react";

type Entry = {
  id: symbol;
  priority: number;
  order: number;
  onClose: () => void;
};

let seq = 0;
const entries: Entry[] = [];
let listening = false;

function topEntry(): Entry | undefined {
  let best: Entry | undefined;
  for (const entry of entries) {
    if (!best || entry.priority > best.priority || (entry.priority === best.priority && entry.order > best.order)) {
      best = entry;
    }
  }
  return best;
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key !== "Escape" || e.defaultPrevented || entries.length === 0) return;
  // Yield to external modal dialogs (e.g. Radix Dialog / Sheet) that manage their own Escape.
  if (document.querySelector('[role="dialog"][aria-modal="true"]:not([data-escape-managed="true"])')) return;
  const top = topEntry();
  if (!top) return;
  e.preventDefault();
  e.stopPropagation();
  top.onClose();
}

function syncListener() {
  if (typeof window === "undefined") return;
  if (entries.length > 0 && !listening) {
    window.addEventListener("keydown", handleKeyDown, true);
    listening = true;
  } else if (entries.length === 0 && listening) {
    window.removeEventListener("keydown", handleKeyDown, true);
    listening = false;
  }
}

/**
 * Registers an Escape-key layer so a single Escape press closes only the topmost active overlay.
 * Layers are ordered by `priority` (higher first), then by most recent activation.
 */
export function useEscapeLayer(active: boolean, onClose: () => void, priority = 10) {
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;

  React.useEffect(() => {
    if (!active) return;
    const entry: Entry = {
      id: Symbol(),
      priority,
      order: ++seq,
      onClose: () => onCloseRef.current(),
    };
    entries.push(entry);
    syncListener();
    return () => {
      const idx = entries.indexOf(entry);
      if (idx >= 0) entries.splice(idx, 1);
      syncListener();
    };
  }, [active, priority]);
}

/**
 * Moves focus into a dialog/drawer when opened and restores focus to the trigger when closed.
 */
export function useDialogFocus(open: boolean, containerRef: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const prev = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const el = containerRef.current;
    if (el && !el.contains(document.activeElement)) {
      const target =
        el.querySelector<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? el;
      target.focus({ preventScroll: true });
    }
    return () => {
      if (prev && prev.isConnected) {
        prev.focus({ preventScroll: true });
      }
    };
  }, [open, containerRef]);
}
