"use client";

import { Close, Info } from "./college-icons";
import { Popover } from "radix-ui";
import type { ReactNode } from "react";
import type { CollegeDetailRound } from "./college-detail-view";

export function Explanation({ title, label, children }: { title: string; label?: string; children: ReactNode }) {
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`${label ? label + " · " : ""}${title} details`}
        className="inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center gap-1 rounded-lg px-1 align-middle text-[13px] font-medium text-[#38383c] hover:bg-[#fff5ed] focus-visible:outline-2 focus-visible:outline-[#a63700] data-[state=open]:bg-[#ffede0] data-[state=open]:text-[#202023]"
      >
        {label}
        <Info />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-label={title}
          sideOffset={5}
          collisionPadding={{ top: 68, left: 16, right: 16, bottom: 88 }}
          className="z-[150] w-72 max-w-[calc(100vw-32px)] max-h-[var(--radix-popover-content-available-height)] overflow-y-auto rounded-2xl bg-white p-4 text-left text-[15px] leading-6 text-[#38383c] shadow-[0_6px_28px_#20202322] ring-1 ring-[#20202314]"
        >
          <div className="mb-1 flex items-center justify-between gap-2 font-semibold text-[#202023]">
            {title}
            <Popover.Close aria-label="Close explanation" className="-mr-2 -my-1 grid size-9 shrink-0 place-items-center rounded-full text-[#38383c] hover:bg-[#f1f0ee] focus-visible:outline-2 focus-visible:outline-[#a63700]">
              <Close className="size-4" />
            </Popover.Close>
          </div>
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function RoundInfo({ round }: { round: CollegeDetailRound }) {
  return (
    <Explanation title={round.name} label={round.isBinding ? "Binding" : round.isRestrictive ? "Restrictive" : undefined}>
      {round.isBinding ? <p>You must go if admitted.</p> : round.isRestrictive ? <p>It limits where else you can apply early.</p> : null}
      <p>{round.deadlineDisplay}</p>
    </Explanation>
  );
}
