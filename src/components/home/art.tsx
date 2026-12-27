export const ink = "var(--art-ink)";
export const orange = "var(--brand)";
export const ice = "var(--art-peach)";
export const apricot = "var(--art-apricot)";

export function SpeedLines({ transform }: { transform?: string }) {
  return (
    <g transform={transform}>
      <path d="M16 41h47l-4 8H8Z" fill={orange} />
      <path d="M19 56h37l-2 8H12Z" fill={apricot} />
      <path d="M24 71h31l2 8H17Z" fill={ice} />
    </g>
  );
}

export function CollegeArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 194 110" className="w-[34%] max-w-[152px] shrink-0">
      <SpeedLines transform="translate(-4 13) scale(.76)" />
      <g transform="rotate(-12 122 54)">
        <path fill={ice} d="M81 48v34q41 31 82 0V48Z" />
        <path fill={ink} d="M81 49v17l41 16 41-16V49Z" />
        <path fill={ink} d="M50 39 122 9l71 30-71 29Z" />
        <path d="m122 39 49 9v28" fill="none" stroke={orange} strokeWidth="5" strokeLinejoin="round" />
        <circle cx="122" cy="39" r="5" fill={orange} />
        <path fill={orange} d="M167 72h8l4 22h-16Z" />
      </g>
    </svg>
  );
}
