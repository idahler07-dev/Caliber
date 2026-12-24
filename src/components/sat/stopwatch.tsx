/** The face fades into the panel behind the controls. */
export function Stopwatch() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 228"
      fill="none"
      className="pointer-events-none absolute top-0 -right-4 -z-10 w-[42%] max-w-[116px] sm:right-5 sm:top-0 sm:max-w-[144px]"
    >
      <defs>
        <linearGradient id="watch-metal" x2=".85" y2="1">
          <stop stopColor="var(--ink-muted)" />
          <stop offset=".4" stopColor="var(--ink)" />
          <stop offset=".66" stopColor="var(--ink-2)" />
          <stop offset="1" stopColor="var(--ink)" />
        </linearGradient>
        <linearGradient id="watch-face" x2=".2" y2="1">
          <stop stopColor="var(--surface)" />
          <stop offset=".77" stopColor="var(--surface-2)" />
          <stop offset="1" stopColor="var(--line)" />
        </linearGradient>
        <linearGradient id="watch-shade" x2="0" y2="1">
          <stop offset=".58" stopColor="white" />
          <stop offset=".98" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id="watch-blend">
          <rect width="240" height="228" fill="url(#watch-shade)" />
        </mask>
      </defs>
      <g mask="url(#watch-blend)">
        <g stroke="var(--line-strong)" opacity=".6">
          <path d="M0 113h88M28 131h51M12 149h74" />
          <circle cx="138" cy="133" r="102" strokeDasharray="2 8" />
        </g>
        <g transform="translate(132 130) rotate(16)">
          <circle cy="9" r="84" fill="var(--ink)" opacity=".08" />
          <rect x="-10" y="-102" width="20" height="25" rx="4" fill="url(#watch-metal)" />
          <rect x="-20" y="-112" width="40" height="17" rx="5" fill="var(--brand)" />
          <path d="M-16-108h32" stroke="var(--surface)" strokeWidth="2" opacity=".55" />
          <rect transform="rotate(46)" x="-13" y="-94" width="26" height="15" rx="4" fill="url(#watch-metal)" />
          <circle r="86" fill="url(#watch-metal)" />
          <circle r="81" stroke="var(--on-night)" opacity=".33" />
          <circle r="73" fill="url(#watch-face)" stroke="var(--ink)" strokeWidth="2" />
          <path d="M0 0V-69A69 69 0 0 1 68 12Z" fill="var(--brand)" opacity=".15" />
          <path d="M0-69A69 69 0 0 1 68 12" stroke="var(--brand)" strokeWidth="5" />
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${i * 6})`}
              d={i % 5 ? "M0-63v4" : "M0-63v10"}
              stroke={i % 5 ? "var(--line-strong)" : "var(--ink)"}
              strokeWidth={i % 5 ? 1.5 : 3}
            />
          ))}
          <circle cy="28" r="16" stroke="var(--line-strong)" strokeWidth="2" />
          <path d="M0 28l-6-9" stroke="var(--ink)" strokeWidth="2" />
          <path d="M-21 0L59 10L-21 6Z" fill="var(--brand)" />
          <circle r="9" fill="var(--ink)" />
          <circle r="4" fill="var(--surface)" />
        </g>
      </g>
    </svg>
  );
}
