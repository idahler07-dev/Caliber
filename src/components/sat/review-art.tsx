export function ReviewArt() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute -right-3 bottom-0 -z-10 w-[44%] max-w-[242px] sm:right-0"
      viewBox="0 0 228 164"
      fill="none"
    >
      <defs>
        <linearGradient id="review-sheet" x1="0" x2="1" y2="1">
          <stop stopColor="var(--surface)" />
          <stop offset="1" stopColor="var(--line)" />
        </linearGradient>
        <linearGradient id="review-ribbon" x1="0" x2="1" y2=".2">
          <stop stopColor="var(--brand-deep)" />
          <stop offset=".35" stopColor="var(--brand)" />
          <stop offset=".88" stopColor="var(--brand)" />
          <stop offset="1" stopColor="var(--brand-deep)" />
        </linearGradient>
      </defs>
      <g transform="rotate(9 130 105)">
        <rect
          x="58"
          y="33"
          width="126"
          height="160"
          rx="13"
          stroke="var(--line)"
          fill="url(#review-sheet)"
        />
        <rect
          x="65"
          y="37"
          width="126"
          height="160"
          rx="13"
          fill="var(--ink)"
          opacity=".07"
        />
      </g>
      <g transform="rotate(-11 124 94)">
        <rect
          x="46"
          y="36"
          width="135"
          height="165"
          rx="12"
          fill="var(--ink)"
        />
        <rect
          x="52"
          y="33"
          width="133"
          height="165"
          rx="12"
          fill="url(#review-sheet)"
          stroke="var(--line)"
        />
        <path d="M68 35v150" stroke="var(--line)" />
        <path
          d="M84 67h31M84 76h20"
          stroke="var(--ink)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {[0, 1, 2, 3].map((i) => (
          <g
            key={i}
            transform={`translate(84 ${102 + i * 18})`}
            stroke="var(--ink-muted)"
            strokeWidth="2"
          >
            <circle r="4" />
            <path
              d={i === 2 ? "M13 0h38" : "M13 0h62"}
              strokeLinecap="round"
              opacity=".55"
            />
          </g>
        ))}
        <path d="M139 38h30v69l-15-12-15 12z" fill="var(--ink)" opacity=".13" />
        <path d="M128 33q0-8 8-8h30v8z" fill="var(--brand-deep)" />
        <path
          d="M136 25h29q-6 0-6 8v65l-15-12-15 12V33q0-8 7-8Z"
          fill="url(#review-ribbon)"
          transform="translate(6 0)"
        />
        <path
          d="M139 33v56M161 33v56"
          stroke="var(--surface)"
          opacity=".5"
          strokeDasharray="3 3"
        />
      </g>
    </svg>
  );
}
