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

/* Caliber Bank: our own C mark on a tilted tile, over a calibration ruler. */
export function CaliberArt({ className }: { className?: string }) {
  const ticks = Array.from({ length: 15 }, (_, i) => i);
  return (
    <svg viewBox="0 0 260 180" className={className} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="cal-tile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3734" />
          <stop offset="1" stopColor="#2a2826" />
        </linearGradient>
      </defs>
      <g transform="translate(40 150)">
        <rect x="0" y="0" width="230" height="22" rx="4" fill="#24221f" stroke="rgba(255,255,255,.12)" />
        {ticks.map((i) => (
          <rect key={i} x={10 + i * 15} y="0" width="1.5" height={i % 5 === 0 ? 11 : 6} fill="rgba(255,255,255,.35)" />
        ))}
      </g>
      <g transform="rotate(-8 162 86)">
        <rect x="102" y="20" width="132" height="132" rx="26" fill="#1f1d1b" opacity=".6" transform="translate(9 9)" />
        <rect x="102" y="20" width="132" height="132" rx="26" fill="url(#cal-tile)" stroke="rgba(255,255,255,.14)" />
        <g transform="translate(118 36) scale(1.56)">
          <path d="M37 13.15A19.5 19.5 0 1 0 50.71 37.5H41.53A11 11 0 1 1 37 22.2V13.15Z" fill="#faf9f6" />
          <rect x="37" y="16.5" width="11.5" height="11.5" fill="#ea580c" />
        </g>
      </g>
    </svg>
  );
}

/* College Board Bank: an official certificate with a seal. Not their logo. */
export function OfficialArt({ className }: { className?: string }) {
  const petals = Array.from({ length: 16 }, (_, i) => i);
  return (
    <svg viewBox="0 0 260 180" className={className} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="cb-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3734" />
          <stop offset="1" stopColor="#2a2826" />
        </linearGradient>
      </defs>
      <g transform="rotate(-7 150 100)">
        <rect x="80" y="26" width="164" height="190" rx="14" fill="#1f1d1b" opacity=".6" transform="translate(10 10)" />
        <rect x="80" y="26" width="164" height="190" rx="14" fill="url(#cb-page)" stroke="rgba(255,255,255,.14)" />
        <rect x="90" y="36" width="144" height="170" rx="8" stroke="rgba(255,255,255,.12)" />
        <rect x="132" y="52" width="60" height="7" rx="3.5" fill="rgba(255,255,255,.55)" />
        <rect x="116" y="68" width="92" height="4" rx="2" fill="rgba(255,255,255,.22)" />
        {[88, 100, 112].map((y, i) => (
          <rect key={y} x="104" y={y} width={[116, 104, 84][i]} height="5" rx="2.5" fill="rgba(255,255,255,.2)" />
        ))}
        <g transform="translate(196 146)">
          <path d="M-12 14 L-18 44 L-8 38 L-2 46 L2 16 Z" fill="#c2410c" />
          <path d="M12 14 L18 44 L8 38 L2 46 L-2 16 Z" fill="#9a3412" />
          {petals.map((i) => (
            <circle key={i} cx={Math.cos((i / 16) * Math.PI * 2) * 22} cy={Math.sin((i / 16) * Math.PI * 2) * 22} r="5" fill="#ea580c" />
          ))}
          <circle r="22" fill="#ea580c" />
          <circle r="15" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1.5" />
          <path d="M-6 0.5 L-1.5 5 L7 -4.5" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}
