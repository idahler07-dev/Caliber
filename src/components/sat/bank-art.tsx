export function ReadingArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 400 240" aria-hidden="true">
      <g transform="rotate(-8 209 142)">
        <path fill="#211f1d" d="M45 181L76 58Q148 44 201 88Q255 47 336 54L364 177Q276 164 213 211H191Q137 174 45 181"/>
        <path fill="#fda265" d="M49 166L81 52Q150 42 204 84Q256 41 329 46L355 164Q274 149 200 204Q126 160 49 166"/>
        <path fill="#fff2de" d="M65 152L92 37Q162 33 204 83L200 198Q155 153 65 152"/>
        <path fill="#ffdcc0" d="M200 198L204 83Q251 31 312 41L340 151Q263 140 200 198"/>
        <path fill="#ffb479" d="M200 198L204 83Q245 35 257 35Q216 83 200 198"/>
        <path fill="#fff" d="M200 198Q226 67 286 21Q286 56 316 121Q249 126 200 198"/>
        <path fill="none" stroke="#504239" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" d="M110 67Q152 67 179 94M104 84Q136 83 174 109M95 122Q133 120 169 143"/>
        <path fill="#ff8a42" d="M99 95Q142 97 175 119L173 133Q139 113 94 110Z"/>
        <path fill="#ea580c" d="M118 153L144 160L135 201L125 185L106 193Z"/>
      </g>
      <g transform="translate(93 34) scale(0.64)">
        <path fill="#ea580c" d="M0-16Q2-2 15 0Q2 2 0 16Q-2 2-15 0Q-2-2 0-16"/>
      </g>
      <g transform="translate(62 72) scale(0.37)">
        <path fill="#ea580c" d="M0-16Q2-2 15 0Q2 2 0 16Q-2 2-15 0Q-2-2 0-16"/>
      </g>
      <g data-part="move">
        <g transform="translate(248 130) rotate(-48)">
          <path fill="#ffc792" d="M0 0L42-15H145Q161-15 161 0Q161 15 145 15H42Z"/>
          <path fill="#191817" d="M0 0L17-6V6Z"/>
          <rect x="42" y="-15" width="101" height="30" rx="0" fill="#c2410c"/>
          <rect x="42" y="-15" width="101" height="10" rx="0" fill="#ff7424"/>
          <rect x="128" y="-15" width="10" height="30" rx="0" fill="#fff5eb"/>
        </g>
      </g>
    </svg>
  );
}

export function MathArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 320 256" aria-hidden="true">
      <path fill="none" stroke="#ffffff" opacity=".22" strokeWidth="1.6" d="M40 26V230M80 26V230M120 26V230M200 26V230M240 26V230M280 26V230M18 44H302M18 84H302M18 164H302M18 204H302" />
      <path stroke="#ece8df" strokeWidth="4" strokeLinecap="round" d="M12 124H300M160 238V24" />
      <path fill="#ece8df" d="M296 116L312 124L296 132ZM152 27L160 11L168 27Z" />
      <path d="M43 44Q160 364 277 44" fill="none" stroke="white" strokeWidth="11" strokeLinecap="round" />
      <g fill="#fff" stroke="#ff701f" strokeWidth="7">
        <circle cx="43" cy="44" r="10" />
        <circle cx="277" cy="44" r="10" />
        <circle cx="160" cy="204" r="10" />
      </g>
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
          <stop offset="0" stopColor="#304462" />
          <stop offset="1" stopColor="#1b2c3b" />
        </linearGradient>
      </defs>
      <g transform="translate(40 150)">
        <rect x="0" y="0" width="230" height="22" rx="4" fill="#202630" stroke="rgba(255,255,255,.12)" />
        {ticks.map((i) => (
          <rect key={i} x={10 + i * 15} y="0" width="1.5" height={i % 5 === 0 ? 11 : 6} fill="rgba(255,255,255,.35)" />
        ))}
      </g>
      <g transform="rotate(-8 162 86)">
        <rect x="102" y="20" width="132" height="132" rx="26" fill="#15181d" opacity=".6" transform="translate(9 9)" />
        <rect x="102" y="20" width="132" height="132" rx="26" fill="url(#cal-tile)" stroke="rgba(255,255,255,.14)" />
        <g transform="translate(118 36) scale(1.56)">
          <path d="M37 13.15A19.5 19.5 0 1 0 50.71 37.5H41.53A11 11 0 1 1 37 22.2V13.15Z" fill="#f6f8fb" />
          <rect x="37" y="16.5" width="11.5" height="11.5" fill="#ff641a" />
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
          <stop offset="0" stopColor="#304462" />
          <stop offset="1" stopColor="#1b2c3b" />
        </linearGradient>
      </defs>
      <g transform="rotate(-7 150 100)">
        <rect x="80" y="26" width="164" height="190" rx="14" fill="#15181d" opacity=".6" transform="translate(10 10)" />
        <rect x="80" y="26" width="164" height="190" rx="14" fill="url(#cb-page)" stroke="rgba(255,255,255,.14)" />
        <rect x="90" y="36" width="144" height="170" rx="8" stroke="rgba(255,255,255,.12)" />
        <rect x="132" y="52" width="60" height="7" rx="3.5" fill="rgba(255,255,255,.55)" />
        <rect x="116" y="68" width="92" height="4" rx="2" fill="rgba(255,255,255,.22)" />
        {[88, 100, 112].map((y, i) => (
          <rect key={y} x="104" y={y} width={[116, 104, 84][i]} height="5" rx="2.5" fill="rgba(255,255,255,.2)" />
        ))}
        <g transform="translate(196 146)">
          <path d="M-12 14 L-18 44 L-8 38 L-2 46 L2 16 Z" fill="#c93700" />
          <path d="M12 14 L18 44 L8 38 L2 46 L-2 16 Z" fill="#202630" />
          {petals.map((i) => (
            <circle key={i} cx={Math.cos((i / 16) * Math.PI * 2) * 22} cy={Math.sin((i / 16) * Math.PI * 2) * 22} r="5" fill="#ff641a" />
          ))}
          <circle r="22" fill="#ff641a" />
          <circle r="15" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1.5" />
          <path d="M-6 0.5 L-1.5 5 L7 -4.5" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}
