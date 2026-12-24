/* Card art for the two question bank sections: drawn, not icons. A page of text with one
   highlighted phrase for Reading and Writing, and a plotted curve for Math. */

export function ReadingArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 180" className={className} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="rw-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#45413d" />
          <stop offset="1" stopColor="#22201e" />
        </linearGradient>
      </defs>
      <g transform="rotate(-8 150 100)">
        <rect x="86" y="30" width="150" height="176" rx="14" fill="#191816" opacity=".6" transform="translate(10 10)" />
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
      <circle cx="216" cy="75.6" r="7" fill="#ea580c" stroke="#191816" strokeWidth="3" />
      <circle cx="148.5" cy="131.8" r="6" fill="#fff" stroke="#191816" strokeWidth="3" />
    </svg>
  );
}

/** Three folded-edge sheets on the same isometric grid as the registration lines. */
export function LayersArt({ id }: { id: string }) {
  const sheet = "M30 96 164 29 Q180 21 196 29 L330 96 Q346 104 330 112 L196 179 Q180 187 164 179 L30 112 Q14 104 30 96Z";
  return (
    <svg aria-hidden="true" viewBox="0 0 360 254" className="block w-full overflow-visible" fill="none">
      <defs>
        <linearGradient id={id + "-paper"} x1="0" y1="0" x2="0.85" y2="1">
          <stop stopColor="var(--on-night)" />
          <stop offset="1" stopColor="var(--on-night-muted)" />
        </linearGradient>
        <linearGradient id={id + "-edge"}>
          <stop stopColor="var(--brand-deep)" />
          <stop offset=".52" stopColor="var(--brand)" />
          <stop offset="1" stopColor="var(--color-brand-tint-line)" />
        </linearGradient>
      </defs>
      <g stroke="var(--night-line)">
        {[-60, 0, 60].map((y) => (
          <path key={y} transform={`translate(0 ${y})`} d="M-90 0 440 265M-90 265 440 0" />
        ))}
      </g>
      <path d={sheet} transform="translate(0 60)" fill="var(--night-2)" stroke="var(--on-night-muted)" strokeWidth="2" />
      <g className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-x-4 motion-safe:group-focus-visible:translate-x-4">
        <path d={sheet} transform="translate(0 36)" fill="var(--brand-deep)" />
        <path d={sheet} transform="translate(0 30)" fill={`url(#${id}-edge)`} />
      </g>
      <path d={sheet} transform="translate(0 6)" fill="var(--on-night-muted)" opacity=".8" />
      <path d={sheet} fill={`url(#${id}-paper)`} stroke="var(--on-night)" strokeWidth="2" />
      <g transform="matrix(1 .5 -1 .5 180 42)" strokeLinecap="round">
        <path d="M15 18h48" stroke="var(--brand)" strokeWidth="11" />
        <path d="M15 41h89m-89 17h77M15 75h91M15 92h55" stroke="var(--night-2)" strokeWidth="6" opacity=".55" />
        <circle cx="99" cy="96" r="14" fill="var(--brand)" />
        <path d="m92 96 5 5 9-11" stroke="var(--on-night)" strokeWidth="4" />
      </g>
    </svg>
  );
}
