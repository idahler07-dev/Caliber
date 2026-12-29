"use client";

import { Popover } from "radix-ui";
import type { ReactNode } from "react";
import type { CollegeDetailRound } from "./college-detail-view";

export function Explanation({ title, label, children }: { title: string; label?: string; children: ReactNode }) {
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`${label ? label + " · " : ""}${title} details`}
        className="inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center gap-1 rounded-lg px-1 align-middle text-[13px] font-medium text-[#405375] hover:bg-[#eef3ff] focus-visible:outline-2 focus-visible:outline-[#3056cc] data-[state=open]:bg-[#eaf0ff] data-[state=open]:text-[#2446bf]"
      >
        {label}
        <svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="10" cy="10" r="8.25" />
          <path d="M10 9v5" strokeLinecap="round" />
          <circle cx="10" cy="6" r="1.05" fill="currentColor" stroke="none" />
        </svg>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-label={title}
          sideOffset={5}
          collisionPadding={{ top: 68, left: 16, right: 16, bottom: 88 }}
          className="z-[150] w-72 max-w-[calc(100vw-32px)] max-h-[var(--radix-popover-content-available-height)] overflow-y-auto rounded-2xl bg-white p-4 text-left text-[15px] leading-6 text-[#38425a] shadow-[0_6px_28px_#15234722] ring-1 ring-[#17234414]"
        >
          <div className="mb-1 flex items-center justify-between gap-2 font-semibold text-[#171932]">
            {title}
            <Popover.Close aria-label="Close explanation" className="-mr-2 -my-1 grid size-9 shrink-0 place-items-center rounded-full text-[#465371] hover:bg-[#edf1fa] focus-visible:outline-2 focus-visible:outline-[#3056cc]">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="m3 3 10 10M13 3 3 13" /></svg>
            </Popover.Close>
          </div>
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function RoundInfo({ round, compact }: { round: CollegeDetailRound; compact?: boolean }) {
  return (
    <Explanation title={round.name} label={compact ? undefined : round.isBinding ? "Binding" : round.isRestrictive ? "Restrictive" : undefined}>
      {round.isBinding ? <p>You must go if admitted.</p> : round.isRestrictive ? <p>It limits where else you can apply early.</p> : null}
      <p>{round.deadlineDisplay}</p>
    </Explanation>
  );
}
