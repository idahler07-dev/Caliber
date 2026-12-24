"use client";

import * as React from "react";
import { animate } from "motion/react";
import { APP_MOTION, EASE_APP } from "@/lib/motion";

type Box = { x: number; y: number; w: number; h: number };

/* Layout position inside the track. Offsets ignore the press scale, unlike getBoundingClientRect. */
function boxIn(track: HTMLElement, el: HTMLElement): Box {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== track) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/*
 * One highlight that slides to the `[data-here]` element of a track.
 * The target is read again on every frame, so the highlight lands in the right
 * place even while a group opens or closes above it.
 */
export function useSlide(here: string) {
  const track = React.useRef<HTMLDivElement>(null);
  const pill = React.useRef<HTMLSpanElement>(null);
  const last = React.useRef<Box | null>(null);

  React.useLayoutEffect(() => {
    const root = track.current;
    const mark = pill.current;
    if (!root || !mark) return;
    const target = () => root.querySelector<HTMLElement>("[data-here]");
    const paint = (b: Box) => {
      mark.style.transform = `translate(${b.x}px, ${b.y}px)`;
      mark.style.width = `${b.w}px`;
      mark.style.height = `${b.h}px`;
      last.current = b;
    };
    const settle = () => {
      const el = target();
      if (!el || !el.offsetWidth) {
        root.removeAttribute("data-slide-ready");
        last.current = null;
        return;
      }
      paint(boxIn(root, el));
      root.setAttribute("data-slide-ready", "");
    };

    let sliding = false;
    let run: { stop: () => void } | undefined;
    const from = last.current;
    const el = target();
    if (from && el?.offsetWidth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sliding = true;
      run = animate(0, 1, {
        duration: APP_MOTION.slide,
        ease: EASE_APP,
        onUpdate: (t) => {
          const to = boxIn(root, el);
          paint({
            x: from.x + (to.x - from.x) * t,
            y: from.y + (to.y - from.y) * t,
            w: from.w + (to.w - from.w) * t,
            h: from.h + (to.h - from.h) * t,
          });
        },
        onComplete: () => {
          sliding = false;
          settle();
        },
      });
    } else settle();

    const observer = new ResizeObserver(() => {
      if (!sliding) settle();
    });
    observer.observe(root);
    return () => {
      run?.stop();
      observer.disconnect();
    };
  }, [here]);

  return { track, pill };
}
