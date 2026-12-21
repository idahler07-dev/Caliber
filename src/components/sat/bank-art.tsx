/* Card art for the two question bank sections: drawn, not icons. A page of text with one
   highlighted phrase for Reading and Writing, and a plotted curve for Math. */

export function ReadingArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 180" className={className} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="rw-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3734" />
          <stop offset="1" stopColor="#2a2826" />
        </linearGradient>
      </defs>
      <g transform="rotate(-8 150 100)">
        <rect x="86" y="30" width="150" height="176" rx="14" fill="#1f1d1b" opacity=".6" transform="translate(10 10)" />
        <rect x="86" y="30" width="150" height="176" rx="14" fill="url(#rw-page)" stroke="rgba(255,255,255,.14)" />
        <rect x="106" y="54" width="78" height="7" rx="3.5" fill="rgba(255,255,255,.55)" />
        {[78, 94, 110, 142, 158].map((y, i) => (
          <rect key={y} x="106" y={y} width={[110, 96, 104, 108, 70][i]} height="5" rx="2.5" fill="rgba(255,255,255,.2)" />
        ))}
        <rect x="104" y="122" width="54" height="11" rx="3" fill="#ea580c" opacity=".9" />
        <rect x="162" y="125" width="52" height="5" rx="2.5" fill="rgba(255,255,255,.2)" />
        <rect x="216" y="119" width="2" height="17" rx="1" fill="#fff" />
      </g>
    </svg>
  );
}

export function MathArt({ className }: { className?: string }) {
  const grid = [0, 1, 2, 3, 4, 5, 6];
  return (
    <svg viewBox="0 0 260 180" className={className} aria-hidden="true" fill="none">
      <g stroke="rgba(255,255,255,.08)">
        {grid.map((i) => (
          <line key={`v${i}`} x1={70 + i * 30} y1="10" x2={70 + i * 30} y2="190" />
        ))}
        {grid.map((i) => (
          <line key={`h${i}`} x1="60" y1={10 + i * 30} x2="260" y2={10 + i * 30} />
        ))}
      </g>
      <line x1="60" y1="130" x2="260" y2="130" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
      <line x1="130" y1="0" x2="130" y2="190" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
      <path d="M78 190 L250 48" stroke="rgba(255,255,255,.7)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M86 20 Q160 250 238 20" stroke="#ea580c" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="216" cy="75.6" r="7" fill="#ea580c" stroke="#1c1a18" strokeWidth="3" />
      <circle cx="148.5" cy="131.8" r="6" fill="#fff" stroke="#1c1a18" strokeWidth="3" />
    </svg>
  );
}

/* A small stack of question cards, the top one with answer choices and one picked. */
export function StackArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 180" className={className} aria-hidden="true" fill="none">
      <rect x="104" y="44" width="136" height="150" rx="14" fill="#2a2826" stroke="rgba(255,255,255,.08)" transform="rotate(8 172 119)" />
      <rect x="96" y="38" width="136" height="150" rx="14" fill="#302e2b" stroke="rgba(255,255,255,.1)" transform="rotate(3 164 113)" />
      <g transform="rotate(-4 160 110)">
        <rect x="88" y="30" width="140" height="156" rx="14" fill="#3a3734" stroke="rgba(255,255,255,.14)" />
        <rect x="104" y="48" width="70" height="7" rx="3.5" fill="rgba(255,255,255,.55)" />
        <rect x="104" y="62" width="100" height="5" rx="2.5" fill="rgba(255,255,255,.2)" />
        {[0, 1, 2, 3].map((i) => {
          const on = i === 2;
          const y = 82 + i * 24;
          return (
            <g key={i}>
              <rect x="102" y={y} width="112" height="18" rx="9" fill={on ? "rgba(234,88,12,.18)" : "rgba(255,255,255,.04)"} stroke={on ? "#ea580c" : "rgba(255,255,255,.16)"} />
              <circle cx="113" cy={y + 9} r="5" fill={on ? "#ea580c" : "none"} stroke={on ? "#ea580c" : "rgba(255,255,255,.45)"} strokeWidth="1.5" />
              <rect x="124" y={y + 7} width={[56, 70, 48, 62][i]} height="4" rx="2" fill={on ? "rgba(255,255,255,.75)" : "rgba(255,255,255,.28)"} />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
