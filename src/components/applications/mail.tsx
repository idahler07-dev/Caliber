"use client";
/*
 * Each application is a letter: the college's logo is on its stamp, its steps are the bar along
 * the bottom, and sending it prints SENT along the foot of the stamp. The drawings are in public/applications.
 */
import type * as React from "react";
import Image from "next/image";
import { CollegeLogo } from "@/components/ui/data";
import { cn } from "@/lib/utils";

/* A square seal saved in the middle of a wide empty canvas: crop the empty sides so it fills its stamp. */
const PADDED_SEAL = /university of alabama$/i;

const INKS = ["orange", "graphite", "gold"];
const inkOf = (name: string) => INKS[[...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % INKS.length];

/* A drawing at the size it was drawn, or scaled to a width. */
function Art({ name, w, h, width = w, className, style }: { name: string; w: number; h: number; width?: number; className?: string; style?: React.CSSProperties }) {
  return <Image unoptimized src={`/applications/${name}.svg`} alt="" width={width} height={Math.round((width * h) / w)} draggable={false} className={cn("max-w-none", className)} style={style} />;
}

function Logo({ college, size }: { college: { name: string; slug?: string }; size: number }) {
  return (
    <span className={cn("grid shrink-0 place-items-center overflow-hidden", PADDED_SEAL.test(college.name) && "[&_img]:object-cover")} style={{ width: size, height: size }}>
      <CollegeLogo name={college.name} slug={college.slug} size={size} />
    </span>
  );
}

/* A stamp, 84 by 100 as drawn: logo above, campus below. Once sent, a printed band takes the
   campus's place, so nothing is ever laid over the drawing. */
export function Stamp({ college, width = 76, sent = false, className }: { college: { name: string; slug?: string }; width?: number; sent?: boolean; className?: string }) {
  const k = width / 84;
  return (
    <span className={cn("relative block shrink-0", className)} style={{ width, height: Math.round(100 * k) }}>
      <Art name={`stamp-${inkOf(college.name)}`} w={84} h={102} width={width} className="absolute top-0 left-0" />
      <span className="absolute grid place-items-center overflow-hidden rounded-[6px]" style={{ left: 22 * k, top: 15 * k, width: 40 * k, height: 40 * k }}>
        <Logo college={college} size={Math.round(35 * k)} />
      </span>
      {sent ? (
        <svg aria-hidden="true" viewBox="0 0 84 102" width={width} height={Math.round((width * 102) / 84)} className="mail-sent absolute top-0 left-0">
          <path d="M6.7 61.5h70.6V89a4.3 4.3 0 0 1-4.3 4.3H11A4.3 4.3 0 0 1 6.7 89z" fill="var(--ink)" />
          <text x="42.7" y="82.4" textAnchor="middle" fontSize="14" fontWeight="700" letterSpacing="1.4" fill="#fff">SENT</text>
        </svg>
      ) : null}
    </span>
  );
}

/* One piece per step, so progress reads as steps and not as a percentage. */
export function StepBar({ done, total, sent = false, title, className }: { done: number; total: number; sent?: boolean; title: string; className?: string }) {
  return (
    <span role="img" aria-label={title} className={cn("flex h-1.5 gap-1", className)}>
      {Array.from({ length: Math.max(1, total) }, (_, i) => (
        <span key={i} className={cn("flex-1 rounded-full transition-colors duration-(--t-slide) ease-(--ease-app)", sent ? "bg-ink" : i < done ? "bg-brand" : "bg-surface-3")} />
      ))}
    </span>
  );
}

/* The letter in the banner. Decoration only: the words beside it say the same thing. */
export function Letter({ college, line, sent, className }: { college?: { name: string; slug?: string }; line?: string; sent?: boolean; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none relative h-[344px] w-[420px] shrink-0 select-none", className)}>
      <div className="absolute -top-5 -left-[62px] h-[380px] w-[520px] -rotate-3">
        <Art name="envelope-back" w={520} h={380} className="absolute inset-0" />
        <div className="mail-letter absolute top-6 left-[81px] rotate-2">
          <Art name="letter" w={358} h={296} />
          <div className="absolute top-[34px] left-[38px] flex w-[290px] items-start gap-3">
            {college ? (
              <>
                <Logo college={college} size={44} />
                <div className="min-w-0 pr-4">
                  <p className="line-clamp-2 text-[19px] leading-[23px] font-semibold tracking-[-.01em] text-balance text-ink">{college.name}</p>
                  {line ? <p className="truncate text-[13px] leading-[18px] text-ink-muted">{line}</p> : null}
                </div>
              </>
            ) : null}
          </div>
          <Art name="writing" w={290} h={66} width={286} className="absolute left-[38px]" style={{ top: college ? 106 : 44 }} />
          {sent ? <Art name="postmark" w={74} h={74} width={78} className="mail-postmark absolute top-[92px] right-7" /> : null}
        </div>
        <Art name="envelope-front" w={520} h={380} className="absolute inset-0" />
        {sent ? null : <Art name="pen" w={256} h={48} width={230} className="mail-pen absolute" style={college ? { left: 270, top: 160 } : { left: 262, top: 122 }} />}
      </div>
    </div>
  );
}
