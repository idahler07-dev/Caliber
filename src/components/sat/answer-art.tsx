export function AnswerArt({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 172 100" fill="none">
      <defs>
        <linearGradient id="paper-fold" x2=".8" y2="1">
          <stop stopColor="var(--surface)" />
          <stop offset="1" stopColor="var(--line)" />
        </linearGradient>
      </defs>
      <g transform="rotate(-9 88 60)">
        <rect x="28" y="19" width="92" height="100" rx="8" fill="var(--ink)" opacity=".1" />
        <rect x="30" y="15" width="92" height="100" rx="8" fill="url(#paper-fold)" stroke="var(--line)" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(48 ${36 + i * 22})`}>
            <path d="M-6 0h5" stroke="var(--ink-muted)" strokeWidth="2" />
            {[0, 1, 2, 3].map((j) => (
              <circle key={j} cx={10 + 14 * j} r="4" stroke="var(--ink-2)" fill={j === 2 - i ? "var(--ink)" : "none"} />
            ))}
          </g>
        ))}
      </g>
      <g transform="translate(139 22) rotate(34)">
        <path d="M-7 12h14v61L0 89l-7-16Z" fill="var(--ink)" opacity=".1" transform="translate(3 3)" />
        <rect x="-7" width="14" height="75" rx="4" fill="var(--brand)" />
        <path d="M-7 73h14L0 89Z" fill="var(--brand-tint)" />
        <path d="M-3 82h6L0 89ZM-7 9H7v6H-7Z" fill="var(--ink)" />
        <path d="M-4 16v56" stroke="var(--surface)" strokeWidth="3" opacity=".4" />
        <path d="M5 16v56" stroke="var(--brand-deep)" strokeWidth="3" />
      </g>
    </svg>
  );
}
