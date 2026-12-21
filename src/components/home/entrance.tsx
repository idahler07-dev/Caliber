"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./entrance.module.css";

// On phones the lower cards can be several screens below the plane.
export function CardEntrance({ children }: { children: ReactNode }) {
  const ref = useRef<SVGGElement>(null);
  const [phase, setPhase] = useState<"waiting" | "enter" | "static">("waiting");

  useEffect(() => {
    const group = ref.current;
    if (!group || !window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("static");
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.6) return;
      observer.disconnect();
      setPhase("enter");
    }, { threshold: 0.6 });
    observer.observe(group);
    return () => observer.disconnect();
  }, []);

  return <g ref={ref} className={phase === "static" ? undefined : styles[phase]}>{children}</g>;
}
