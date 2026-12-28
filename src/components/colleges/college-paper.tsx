/** A single paper object beside each section heading. The printed details are decorative. */
export function CollegePaper({ kind }: { kind: "application" | "cost" | "catalog" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 144 120"
      className="shrink-0"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {kind === "application" ? (
        <g transform="rotate(-8 72 60)">
          <rect x="20" y="38" width="104" height="69" rx="11" fill="#1f368b" opacity=".18"/>
          <path fill="#233687" d="M15 34q0-9 9-9h83q9 0 9 9v60q0 9-9 9H26q-9 0-9-9Z"/>
          <rect x="15" y="22" width="101" height="78" rx="9" fill="#3448be"/>
          <rect x="31" y="15" width="69" height="60" rx="5" fill="#bfccff" transform="rotate(-6 65 45)"/>
          <g transform="rotate(6 72 40)">
            <rect x="39" y="9" width="69" height="60" rx="5" fill="#fffdf7"/>
            <path fill="#dce4ff" d="M48 18h15v15H48z"/>
            <path d="m50 24 5 5 10-12" stroke="#3348cb" strokeWidth="4" fill="none"/>
            <path d="M73 21h25M73 29h16" stroke="#39416a" strokeWidth="4"/>
            <path d="M50 40h47" stroke="#b9c7fa" strokeWidth="3"/>
          </g>
          <path fill="#94aaff" d="M18 49q0-8 8-8h24q5 0 8 5l3 5h61q8 0 7 8l-8 33q-2 9-11 9H27q-9 0-9-9Z"/>
          <path fill="#4659db" d="M18 52q0-8 8-8h24q4 0 7 5l1 2q2 4 7 4h56q8 0 6 8l-7 30q-2 8-10 8H27q-9 0-9-9Z"/>
          <path fill="#5e76ff" d="M27 44h23q4 0 7 5l1 2q2 4 7 4h27L52 101H27q-9 0-9-9V52q0-8 9-8"/>
          <g transform="rotate(-28 85 71)">
            <path fill="#263494" opacity=".6" d="M40 76 59 68h60q4 0 4 4v8q0 4-4 4H59Z"/>
            <path fill="#ffddb3" d="M42 70 60 62v16Z"/>
            <path fill="#222a4b" d="m42 70 8-3.6v7.2Z"/>
            <path fill="#de5614" d="M60 62h54v16H60q-4-2 0-5-4-3 0-6-4-3 0-5"/>
            <path fill="#ff8329" d="M60 62h54v11H60q-4-3 0-6-4-3 0-5"/>
            <path fill="#ffb854" d="M60 62h54v5H60q-4-3 0-5"/>
            <path fill="#ff7540" d="M116 62h7q5 0 5 5v6q0 5-5 5h-7Z"/>
            <path fill="#eb5322" d="M116 73h12q0 5-5 5h-7Z"/>
            <path fill="#fffdf7" d="M110 62h7v16h-7z"/>
            <path fill="#c2ceff" d="M110 73h7v5h-7z"/>
          </g>
        </g>
      ) : kind === "cost" ? (
        <g transform="rotate(9 72 60)">
          <path fill="#1f368b" opacity=".18" d="M17 99q13 0 13-25V27h84v62q0 18-18 18H17Z"/>
          <path fill="#283ba4" d="M32 23q0-6 6-6h67q11 0 11 12v62q0 10-10 10H32Z"/>
          <path fill="#4659db" d="M32 21q0-8 10-8h50l13-2q11 0 11 12v64q0 10-10 10H32Z"/>
          <path fill="#c7d3ff" d="M15 102q13-9 13-36V24q0-13 13-13h64q-12 0-12 13v46q0 25-13 36l-6-5-7 5-6-5-7 5-6-5-7 5-6-5-7 5-6-5-7 5Z"/>
          <path fill="#fffdf7" d="M15 102q13-12 13-39V24q0-13 13-13h64q-13 0-13 13v42q0 25-12 36l-6-5-7 5-6-5-7 5-6-5-7 5-6-5-7 5-6-5Z"/>
          <path d="M41 26h22" stroke="#4659db" strokeWidth="6"/>
          <path d="M40 41h19m10 0h6M40 52h15m14 0h6M40 63h19m10 0h6" stroke="#353d62" strokeWidth="4"/>
          <path d="M40 74h40" stroke="#acbbe8" strokeWidth="2"/>
          <path d="M53 85h23" stroke="#4659db" strokeWidth="5"/>
          <circle cx="107" cy="74" r="25" fill="#1f368b" opacity=".25"/>
          <circle cx="105" cy="70" r="25" fill="#d85213"/>
          <circle cx="105" cy="66" r="25" fill="#ff822e"/>
          <circle cx="105" cy="66" r="20.5" fill="none" stroke="#ffad5a" strokeWidth="2"/>
          <path d="M112 58c-4-4-14-3-14 3 0 7 14 3 14 10 0 6-10 7-14 3m7-22v4m0 20v4" fill="none" stroke="#fffdf7" strokeWidth="4.5"/>
        </g>
      ) : (
        <g transform="rotate(-10 72 60)">
          <path fill="#1f368b" opacity=".2" d="M15 43q-1-6 6-6h98q7 0 8 8l9 49q1 6-5 6H91q-12 0-15 6-8-6-19-6H28q-7 0-8-7Z"/>
          <path fill="#223692" d="M9 37q-1-6 5-6h102q7 0 8 7l10 49q2 8-6 8H93q-10 0-14 4-5 4-10 0-5-4-15-4H24q-7 0-8-7Z"/>
          <path fill="#4659db" d="M9 33q-1-6 5-6h102q7 0 8 7l10 49q2 8-6 8H93q-10 0-14 4-5 4-10 0-5-4-15-4H24q-7 0-8-7Z"/>
          <path fill="#acbdff" d="M16 28q27-7 49 7 21-14 50-7l10 56q-27-4-51 7-24-11-51-7Z"/>
          <path d="M23 79q27-4 51 7 24-11 50-7" stroke="#f8faff" strokeWidth="2" fill="none"/>
          <path fill="#fffdf7" d="M15 19q31-9 49 7 21-14 50-7l10 56q-28-4-51 7-22-12-51-7Z"/>
          <path fill="#dce4ff" d="M64 26q-2 24 9 56 2-33-9-56"/>
          <path d="M28 32q13-3 24 2" fill="none" stroke="#4659db" strokeWidth="6"/>
          <path d="M30 45q12-3 25 2M32 55q12-3 25 2M34 65q12-3 20 1M78 34q10-5 25-4M80 44q10-5 25-4M82 54q10-5 25-4M84 64q11-5 25-4" fill="none" stroke="#39416a" strokeWidth="3.8"/>
          <path fill="#253686" opacity=".22" d="m95 18 15-1 14 70-8-4-7 7Z"/>
          <path fill="#ff7928" d="M91 17q7-2 15-1l13 68-8-5-7 8Z"/>
          <path fill="#df5217" d="m102 74 15-1 2 11-8-5-7 8Z"/>
        </g>
      )}
    </svg>
  );
}
