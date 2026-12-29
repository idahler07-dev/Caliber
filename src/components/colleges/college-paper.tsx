import { useId } from "react";

/** Each scene shares a baseline with the card body. Only the inset detail moves. */
export function CollegePaper({ kind }: { kind: "application" | "cost" | "catalog" }) {
  const id = useId();
  const blue = `url(#${id})`;
  const gold = `url(#${id}-gold)`;
  return (
    <svg viewBox="0 0 180 120" preserveAspectRatio="xMidYMax meet" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2=".7" y2="1">
          <stop stopColor="#4669f5" />
          <stop offset="1" stopColor="#102378" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x2=".8" y2="1">
          <stop stopColor="#ffbc41" />
          <stop offset="1" stopColor="#ff7114" />
        </linearGradient>
      </defs>
      {kind === "application" ? (
        <>
          <path fill="#142871" d="M27 119V37q0-6 6-6h43l11 10h65q7 0 5 8l-14 70Z" />
          <g data-letter="">
            <path fill="#96aafa" d="m67 17 83 9-21 75H48Z" />
            <g transform="matrix(1 .085 -.23 1 58 9)">
              <path fill="#fff6e5" d="M0 0h78v84H0z" />
              <path fill="#c8d3ff" d="M11 11h56v31H11z" />
              <path fill="#8499ef" d="m11 42 19-18 19 12 10-6 8 5v7Z" />
              <circle cx="51" cy="21" r="6" fill="#ff821a" />
              <path stroke="#96a9ef" strokeWidth="4" d="M12 50h54M12 59h44" />
            </g>
          </g>
          <path fill={blue} d="M26 120 12 62q-1-6 5-6h35q6 0 9 6l6 12h77q6 0 5 6l-6 40Z" />
          <g transform="rotate(-18 55 119)">
            <path fill="#ffddb3" d="m55 119 18-6v12Z" />
            <path fill="#14234b" d="m55 119 7-2.4v4.8Z" />
            <path fill={gold} d="M73 113h86v12H73z" />
            <path fill="#e8550e" d="M73 121h86v4H73z" />
            <path fill="#17265f" d="M154 113h6v12h-6z" />
            <path fill="#ffc589" d="M160 113h5a6 6 0 0 1 0 12h-5Z" />
          </g>
        </>
      ) : kind === "cost" ? (
        <>
          <g data-note="">
            <path fill="#889bed" d="m26 43 108-30 17 59-108 30Z" />
            <g transform="rotate(-10 94 62)">
              <path fill="#c6d0ff" d="M39 33h117v61H39z" />
              <path fill="#90a1f3" d="M57 39h81q0 12 12 12v25q-12 0-12 12H57q0-12-12-12V51q12 0 12-12Z" />
              <circle cx="98" cy="63" r="18" fill="#687edc" />
            </g>
          </g>
          {[0, 1, 2].map((n) => (
            <g key={n} transform={`translate(${n === 1 ? 13 : 18} ${105 - n * 16})`}>
              <path fill="#101e65" d="M0-6h65V9c0 8-65 8-65 0Z" />
              <ellipse fill={blue} cx="32.5" cy="-6" rx="32.5" ry="6" />
            </g>
          ))}
          <g transform="rotate(-21 104 86)">
            <ellipse cx="98" cy="85" rx="29" ry="35" fill="#dd570b" />
            <ellipse cx="104" cy="86" rx="29" ry="35" fill={gold} />
            <ellipse cx="104" cy="86" rx="24" ry="29" stroke="#ffc356" strokeWidth="2" />
            <path stroke="#fff6dd" strokeWidth="4" strokeLinecap="round" d="M114 77c-2-11-23-10-20 1 2 8 20 7 20 16 0 10-19 10-21 0m11-29v42" />
          </g>
        </>
      ) : (
        <>
          <path stroke="#152873" strokeWidth="2.4" d="M90 11v27" />
          <path data-ribbon="" fill={gold} d="M91 12c13-7 17 8 29 2-6 16-17 5-29 11Z" />
          {[0, 1].map((side) => (
            <g key={side} transform={side ? "translate(180) scale(-1 1)" : undefined}>
              <path fill="#f6dfc4" d="M30 69h38v48H30z" />
              <path fill="#17286e" d="M35 100V85a4 4 0 0 1 8 0v15Zm12 0V85a4 4 0 0 1 8 0v15Z" />
              <path fill={blue} d="m26 70 17-18 47-17v35Z" />
              <path fill="#fff6e5" d="M28 70h34v5H28z" />
              <path fill={blue} d="M2 120q8-16 23-10 13-14 32 0v10Z" />
              <path fill={blue} d="M19 47C7 76 3 105 19 109c15-1 12-36 0-62Z" />
              <path stroke="#142672" strokeWidth="3" d="M19 96v24" />
            </g>
          ))}
          <path fill="#dec5ad" d="M56 65h68v48H56z" />
          <path fill="#102164" d="M82 111V91a8 8 0 0 1 16 0v20Z" />
          {[58, 73, 107, 122].map((x) => (
            <path key={x} transform={`translate(${x} 68)`} fill="#fff7e6" d="M-6 0H6v5H4v33h2v5H-6v-5h2V5h-2Z" />
          ))}
          <path fill="#fff7e6" d="M51 69v-8l39-21 39 21v8Z" />
          <path fill="#e2c7ad" d="m59 61 31-16 31 16-31-11Z" />
          <path fill="#fff8eb" stroke="#e1d3cc" d="M42 120v-4h6v-4h6v-4h72v4h6v4h6v4Zm6-4h84m-78-4h72" />
        </>
      )}
    </svg>
  );
}
