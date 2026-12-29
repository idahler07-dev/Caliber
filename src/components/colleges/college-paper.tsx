/** Stationery drawn in cross sections. Paths share a light source at the upper right. */
const layers = Array.from({ length: 26 }, (_, i) => i / 25);

export function CollegePaper({ kind }: { kind: "application" | "cost" | "catalog" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 180 120" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {kind === "application" ? (
        <g transform="translate(91 60)">
          {layers.map(t => (
            <rect key={t} x="-32" y="-39" width="64" height="78" rx="9"
              transform={`translate(${58*t-29} ${4-9*t}) rotate(${52*t-27})`}
              opacity={.23 + t*.53} strokeWidth=".88" />
          ))}
          <g transform="translate(29 -5) rotate(25)">
            <rect x="-32" y="-39" width="64" height="78" rx="9" fill="#3548bd" fillOpacity=".66" strokeWidth="1.4" />
            <path d="m-14 0 10 10L15-11" strokeWidth="4" />
          </g>
        </g>
      ) : kind === "cost" ? (
        <g transform="translate(76 55)">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={`M-48 ${28-5*i}a48 19 0 0 0 96 0`} opacity={.48+i*.04} strokeWidth="1.15" />
          ))}
          <path d="M-48-27V28M48-27V28" opacity=".75" />
          <ellipse rx="48" ry="19" cy="-27" fill="#037078" strokeWidth="1.45" />
          <ellipse rx="39" ry="14" cy="-27" opacity=".64" />
          <g transform="translate(45 14) rotate(9)">
            {[6, 3, 0].map(x => (
              <ellipse key={x} cx={x} rx="31" ry="36" fill="#08747e" fillOpacity=".93" strokeWidth="1.3" />
            ))}
            <ellipse rx="26" ry="31" opacity=".7" />
            <path d="M9-12C-6-22-18-5-2-1L3 1C18 6 6 22-10 12M0-20v40" strokeWidth="3" />
          </g>
        </g>
      ) : (
        <g transform="translate(90 102) rotate(-5)">
          {[-1, 1].map(side => (
            <g key={side} transform={`scale(${side} 1) skewY(-5)`}>
              {layers.filter((_, i) => i % 2 === 0).map(t => (
                <path key={t} opacity={.36+t*.52} strokeWidth=".88"
                  d={`M0 0 Q22 ${-18-t*11} ${74-48*t} ${-4-32*t} v-55 Q20 ${-73-11*t} 0-55 Z`} />
              ))}
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
