"use client";

import * as React from "react";
import { Collapsible as C } from "radix-ui";
import { ChevronDown } from "./icons";
import { cn } from "@/lib/utils";

/** A named row that opens (SYS-25): 56px, title left, summary right, the chevron turns. */
export function Disclosure({
  title,
  summary,
  defaultOpen = false,
  id,
  className,
  children,
}: {
  title: string;
  summary?: React.ReactNode;
  defaultOpen?: boolean;
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <C.Root id={id} open={open} onOpenChange={setOpen} className={className}>
      <C.Trigger className="group flex min-h-14 w-full cursor-pointer items-center gap-3 text-left">
        <span className="min-w-0 flex-1 text-card text-ink">{title}</span>
        {summary != null ? <span className="num shrink-0 text-small text-ink-muted">{summary}</span> : null}
        <ChevronDown className={cn("size-4 shrink-0 text-ink-muted transition-transform duration-200 ease-standard", open && "rotate-180")} aria-hidden="true" />
      </C.Trigger>
      <C.Content className="disclosure overflow-hidden">{children}</C.Content>
    </C.Root>
  );
}
