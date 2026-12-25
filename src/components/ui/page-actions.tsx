"use client";

import * as React from "react";
import { createPortal } from "react-dom";

const WIDE = "(min-width: 768px)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(WIDE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** A page's buttons: in the top bar beside Ask Cal from a tablet up, under the title on a phone. */
export function PageActions({ children }: { children: React.ReactNode }) {
  const wide = React.useSyncExternalStore(subscribe, () => window.matchMedia(WIDE).matches, () => false);
  const [slot, setSlot] = React.useState<HTMLElement | null>(null);
  React.useEffect(() => setSlot(document.getElementById("page-actions")), []);
  if (wide && slot) return createPortal(children, slot);
  return <div className="flex w-full items-center gap-2 md:hidden">{children}</div>;
}
