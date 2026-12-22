"use client";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Week({ done, children }: { done: boolean[]; children: ReactNode[] }) {
  const [filter, setFilter] = useState("All");
  const visible = children.filter((_, i) => filter === "All" || done[i] === (filter === "Done"));
  return <>
    <div className="flex gap-1 px-3 py-2" role="group" aria-label="Filter sessions">
      {["All", "To do", "Done"].map(label =>
        <button type="button" key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}
          className={cn("min-h-9 rounded-full px-3 text-sm font-medium motion-safe:transition-colors",
            filter === label ? "bg-action text-white" : "text-ink-muted hover:bg-surface-2")}>{label}</button>)}
    </div>
    <ul className="divide-y divide-line-subtle">{visible}</ul>
    {!visible.length && <p role="status" className="p-5 text-sm text-ink-muted">{filter === "Done" ? "Completed sessions will appear here." : "All caught up for this week."}</p>}
  </>;
}
