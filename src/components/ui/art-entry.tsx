"use client";

import * as React from "react";

/** Drops the coins once, when 70% of the card is on screen. The CSS in illustration.module.css does the moving. */
export function ArtEntry() {
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    const card = ref.current?.closest<HTMLElement>("[data-art-entry]");
    if (!card) return;
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.intersectionRatio >= 0.7)) return;
        card.dataset.played = "";
        seen.disconnect();
      },
      { threshold: 0.7 },
    );
    seen.observe(card);
    return () => seen.disconnect();
  }, []);
  return <span ref={ref} hidden />;
}
