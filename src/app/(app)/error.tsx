"use client";

import { Button } from "@/components/ui/button";

function DisconnectedPlug() {
  return (
    <svg aria-hidden="true" viewBox="0 0 280 160" className="mb-5 w-52 sm:w-64">
      <defs>
        <linearGradient id="socket" x2="0" y2="1">
          <stop stopColor="#353e4c" />
          <stop offset=".22" stopColor="#596477" />
          <stop offset=".68" stopColor="#242b36" />
          <stop offset="1" stopColor="#111620" />
        </linearGradient>
        <linearGradient id="plug" x2="0" y2="1">
          <stop stopColor="#ff8c30" />
          <stop offset=".23" stopColor="#ffb569" />
          <stop offset=".65" stopColor="#ff700b" />
          <stop offset="1" stopColor="#ce4303" />
        </linearGradient>
        <linearGradient id="pins" x2="0" y2="1">
          <stop stopColor="#687180" />
          <stop offset=".3" stopColor="#f4f6fc" />
          <stop offset=".72" stopColor="#959eae" />
          <stop offset="1" stopColor="#535e70" />
        </linearGradient>
        <linearGradient id="cable">
          <stop stopColor="#596477" stopOpacity="0" />
          <stop offset=".2" stopColor="#353e4c" />
          <stop offset=".8" stopColor="#353e4c" />
          <stop offset="1" stopColor="#596477" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="plug-shade">
          <stop stopColor="#172035" stopOpacity=".21" />
          <stop offset="1" stopColor="#172035" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="83" cy="137" rx="62" ry="8" fill="url(#plug-shade)" />
      <ellipse cx="199" cy="137" rx="56" ry="7" fill="url(#plug-shade)" />
      <path d="M0 127Q24 126 50 101M228 80Q254 80 280 110" fill="none" stroke="url(#cable)" strokeWidth="11" />
      <g transform="translate(86 90) rotate(-16)">
        <rect x="-50" y="-12" width="30" height="24" rx="7" fill="url(#socket)" />
        <path d="M-43-10V10M-37-10V10" stroke="#141b25" strokeWidth="3" />
        <path d="M-30-8Q-30-27 13-28H24V28H13Q-30 27-30 8Z" fill="url(#socket)" />
        <rect x="14" y="-31" width="13" height="62" rx="5" fill="url(#socket)" />
        <ellipse cx="26" rx="7" ry="30" fill="#151b25" stroke="#566173" />
        <path d="M25-13V-6M25 6V13" stroke="#03070d" strokeWidth="4" strokeLinecap="round" />
        <path d="M-21-15Q-12-23 7-23" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g transform="translate(191 70) rotate(14)">
        <rect x="22" y="-12" width="27" height="24" rx="7" fill="url(#socket)" />
        <path d="M37-10V10M43-10V10" stroke="#141b25" strokeWidth="3" />
        <rect x="-50" y="-15" width="28" height="9" rx="3" fill="url(#pins)" />
        <rect x="-50" y="6" width="28" height="9" rx="3" fill="url(#pins)" />
        <path d="M-25-28H-9Q31-27 31-7V7Q31 27-9 28H-25Z" fill="url(#plug)" />
        <rect x="-29" y="-31" width="13" height="62" rx="5" fill="url(#plug)" />
        <path d="M-9-23Q8-23 19-17" fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth="2" strokeLinecap="round" />
        <path d="M-6-10V10M1-10V10M8-10V10" stroke="#b83a02" strokeOpacity=".38" strokeWidth="3" strokeLinecap="round" />
      </g>
      <path d="M119 43L110 34M132 36L133 23M145 43L154 34" fill="none" stroke="#f87618" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[72svh] flex-col items-center justify-center py-8 text-center">
      <DisconnectedPlug />
      <div role="alert">
        <h1 className="text-[26px] leading-tight font-semibold tracking-tight sm:text-3xl">
          Something went wrong
        </h1>
        <p className="mt-2 text-base text-ink-2">We couldn’t load this page.</p>
      </div>
      <Button type="button" size="lg" className="mt-6 min-w-36" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
