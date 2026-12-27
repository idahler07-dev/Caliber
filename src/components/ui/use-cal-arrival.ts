"use client";

import * as React from "react";
import { useReducedMotion } from "./use-reduced-motion";

type Place = "home" | "greeting" | "dock";

function visibleCal(place?: Place) {
  const selector = place ? `[data-cal-place="${place}"]` : "[data-cal-place]";
  return Array.from(document.querySelectorAll<HTMLElement>(selector)).find((node) => {
    const box = node.getBoundingClientRect();
    return box.width > 0 && box.top >= 0 && box.bottom <= window.innerHeight;
  });
}

// Move the destination artwork inside its own space. The hit area never moves.
function arrive(node: HTMLElement, from?: DOMRect) {
  const box = node.getBoundingClientRect();
  const place = node.dataset.calPlace;
  const log = node.closest<HTMLElement>("[data-testid=cal-log]");
  const bounds = log?.getBoundingClientRect();
  const duration = place === "greeting" ? 720 : 480;
  const dock = place === "dock";
  let x = 0;
  let y = 0;
  let scale = dock ? 0.94 : 0.88;
  let rise = dock ? 4 : 10;
  const animations: Animation[] = [];

  if (from && bounds && log) {
    // Only the empty greeting can accommodate a full arc. Keep both ends
    // clear of navigation, the composer and the scrolling area's edges.
    const radius = Math.min(box.width, from.width) / 2;
    const cx = Math.min(bounds.right - radius, Math.max(bounds.left + radius, from.left + from.width / 2));
    const cy = Math.min(bounds.bottom - radius, Math.max(bounds.top + radius, from.top + from.height / 2));
    x = cx - box.left - box.width / 2;
    y = cy - box.top - box.height / 2;
    scale = radius * 2 / box.width;
    rise = Math.max(0, Math.min(35, box.top - bounds.top - 3));
    if (y > 0) {
      // Reveal the text once the avatar has cleared its lines.
      for (const item of log.querySelectorAll<HTMLElement>("[data-cal-intro]")) {
        animations.push(item.animate([{ opacity: 0 }, { opacity: 1 }], {
          delay: duration * 0.65, duration: 145, fill: "backwards",
        }));
      }
    }
  }

  const travel = node.animate([
    { transform: `translate(${x}px, ${y}px) scale(${scale})` },
    { transform: `translate(${x * 0.42}px, ${Math.min(0, y * 0.42) - rise}px) scale(${0.55 + scale * 0.45})`, offset: 0.44 },
    { transform: "translateY(1px) scale(1.025, 0.97)", offset: 0.82 },
    { transform: "none" },
  ], { duration, easing: "cubic-bezier(.42,0,.5,1)" });
  animations.push(travel);
  const stop = () => animations.forEach((animation) => animation.cancel());
  const events = new AbortController();
  for (const event of ["resize", "wheel", "touchmove", "pointerdown", "keydown"]) {
    window.addEventListener(event, stop, { signal: events.signal, passive: true });
  }
  void Promise.allSettled(animations.map((a) => a.finished)).then(() => events.abort());
  return stop;
}

export function useCalArrival(pathname: string) {
  const reduced = useReducedMotion(true);
  const previous = React.useRef(pathname);
  const origin = React.useRef<{ path: string; box: DOMRect } | null>(null);

  React.useEffect(() => {
    if (reduced) return;
    const remember = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element && event.target.closest("a");
      const box = link && visibleCal()?.getBoundingClientRect();
      origin.current = link && box ? { path: link.pathname, box } : null;
    };
    document.addEventListener("click", remember, true);
    return () => document.removeEventListener("click", remember, true);
  }, [reduced]);

  React.useLayoutEffect(() => {
    const changed = previous.current !== pathname;
    previous.current = pathname;
    if (!changed || reduced) return;
    const from = origin.current?.path === pathname ? origin.current.box : undefined;
    origin.current = null;
    const place = pathname === "/cal" ? "greeting" : pathname === "/home" ? "home" : "dock";
    if (
      place === "dock" &&
      window.matchMedia("(min-width: 768px)").matches &&
      ["/settings", "/sat/tests"].some((p) => pathname === p || pathname.startsWith(`${p}/`))
    ) {
      return;
    }
    let stop: (() => void) | undefined;
    // App Router may stream the page after its navigation bar has changed.
    const observer = new MutationObserver(start);
    function start() {
      const node = visibleCal(place);
      if (!node) return;
      observer.disconnect();
      stop = arrive(node, from);
    }
    observer.observe(document.getElementById("main") ?? document.body, { childList: true, subtree: true });
    start();
    const timeout = window.setTimeout(() => observer.disconnect(), 4000);
    return () => {
      window.clearTimeout(timeout);
      observer.disconnect();
      stop?.();
    };
  }, [pathname, reduced]);
}
