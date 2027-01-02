import { cn } from "@/lib/utils";

/** Small, unframed illustrations for the comparison headings. */
const symbols = {
  college: (
    <>
      <path fill="#27324b" d="M5 12h18v8q-9 7-18 0Z" />
      <path fill="#52648a" d="M5 12h9v11q-5 0-9-3Z" />
      <path fill="#192237" d="m1 10 13-6 13 6v3l-13 6-13-6Z" />
      <path fill="#405278" d="M1 10 14 3l13 7-13 6Z" />
      <path fill="#6278a3" d="M1 10 14 3l4 2-12 7Z" />
      <path d="m14 10 10 3v7" fill="none" stroke="#ffad22" strokeWidth="2" strokeLinecap="round" />
      <path d="m22 22 1-4h2l1 4q-2 2-4 0Z" fill="#f58015" />
    </>
  ),
  admit: (
    <>
      <path fill="#553daa" d="M12.5 5a11 11 0 1 0 11 11h-11Z" />
      <path fill="#8666e1" d="M12.5 3a11 11 0 1 0 11 11h-11Z" />
      <path fill="#b39aff" d="M16 2v9h10A11 11 0 0 0 16 2Z" />
      <path fill="#694cc6" d="M3 19q5 6 14 4A11 11 0 0 0 23.5 14Z" />
    </>
  ),
  sat: (
    <g transform="rotate(12 14 14)">
      <rect x="2" y="17" width="6" height="9" rx="2" fill="#2f539c" />
      <rect x="11" y="10" width="6" height="16" rx="2" fill="#2f539c" />
      <rect x="20" y="4" width="6" height="22" rx="2" fill="#2f539c" />
      <rect x="2" y="15" width="6" height="9" rx="2" fill="#90c9ff" />
      <rect x="11" y="8" width="6" height="16" rx="2" fill="#589af8" />
      <rect x="20" y="2" width="6" height="22" rx="2" fill="#416ce3" />
    </g>
  ),
  cost: (
    <>
      {[17, 11, 5].map(y => (
        <g key={y}>
          <path fill="#da7412" d={`M3 ${y}h22v4a11 4 0 0 1-22 0Z`} />
          <path fill="#ffb41a" d={`M5 ${y}h16v6q-9 3-16 0Z`} />
          <ellipse cx="14" cy={y} rx="11" ry="4" fill="#ffdf64" />
        </g>
      ))}
      <ellipse cx="14" cy="5" rx="7" ry="2" fill="#ffbb23" />
    </>
  ),
  round: (
    <>
      <path d="M6 26V3" stroke="#414d66" strokeWidth="3" strokeLinecap="round" />
      <path d="M7 4c6-5 12 4 19-1v14c-7 5-13-4-19 1Z" fill="#fa6244" />
      <path d="M17 5q5 1.8 9-2v14q-4 3-9 1Z" fill="#d63b27" />
      <path d="M8 5q3-2 7 0" stroke="#ffa688" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
};

export function ListSymbol({ kind, className }: { kind: keyof typeof symbols; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" className={cn("size-6 shrink-0", className)}>
      {symbols[kind]}
    </svg>
  );
}
