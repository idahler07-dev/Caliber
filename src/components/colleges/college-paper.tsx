/** Small editorial illustrations. Keep the paper, binding and accent consistent. */
export function CollegePaper({ kind }: { kind: "application" | "cost" | "catalog" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 104 76" className="w-[72px] shrink-0 @3xl:w-[96px]">
      <ellipse cx="52" cy="67" rx="41" ry="3" fill="#20242c" opacity=".08" />
      {kind === "application" ? (
        <>
          <path fill="#242832" d="M11 18q0-5 5-5h23q3 0 5 3l4 5h38q5 0 5 5v35q0 5-5 5H17q-6 0-6-6Z" />
          <g transform="rotate(-8 51 36)">
            <rect x="26" y="10" width="52" height="50" rx="3" fill="#bec5ce" />
            <rect x="28" y="7" width="52" height="49" rx="3" fill="#fff" stroke="#d4d9e0" />
            <path fill="#ff681b" d="M65 7h10v19l-5-3-5 3Z" />
            <path stroke="#59606e" strokeWidth="3" strokeLinecap="round" d="M36 17h15" />
            <path stroke="#c5cbd5" strokeWidth="2.5" strokeLinecap="round" d="M36 24h21m-21 6h31" />
          </g>
          <path fill="#545d6d" d="M11 61l6-24q1-4 6-4h69q6 0 4 6l-6 23q-1 4-6 4H16q-5 0-5-5Z" />
          <path fill="#383e4b" d="M12 62l6-22q1-4 6-4h71l-6 26q-1 4-6 4H16q-4 0-4-4Z" />
          <path stroke="#ff7832" strokeLinecap="round" strokeWidth="4" d="M26 44h16" />
        </>
      ) : kind === "cost" ? (
        <g transform="rotate(6 52 38) translate(-6 0) scale(1.14 1)">
          <path fill="#262b35" d="M18 17q0-8 9-8h47q9 0 9 8v8H18Z" />
          <path fill="#b3bbc8" d="M27 9h47q-7 0-7 8v27q0 18-10 21l-5-4-6 4-6-4-6 4-6-4-6 4q7-9 7-23V17Z" />
          <path fill="#fff" stroke="#cbd0da" d="M26 9h48q-7 0-7 8v26q0 13-8 19l-5-4-6 4-6-4-6 4-6-4-6 4-6-4q8-6 8-19Z" />
          <path stroke="#343b48" strokeLinecap="round" strokeWidth="3.5" d="M34 19h13" />
          <path stroke="#a7afbb" strokeLinecap="round" strokeWidth="2.5" d="M34 29h13m9 0h4M34 36h9m13 0h4" />
          <path stroke="#ff6514" strokeLinecap="round" strokeWidth="4" d="M43 47h15" />
        </g>
      ) : (
        <>
          <path fill="#272c36" d="M6 21q0-4 4-4h84q4 0 4 4v39q0 4-4 4H62q-10 7-20 0H10q-4 0-4-4Z" />
          <path fill="#a0a9b7" d="M11 16h82v43H70q-10 0-18 5-8-5-18-5H11Z" />
          <path fill="#d1d7df" d="M13 13q21-6 39 5 18-11 39-5v43q-21-4-39 6-18-10-39-6Z" />
          <path fill="#fff" stroke="#c9cfd8" d="M16 9q18-4 36 8 18-12 36-8v43q-18-4-36 9-18-13-36-9Z" />
          <path fill="#e1e6ed" d="M52 17q6-4 11-6l-3 45-8 5Z" />
          <path fill="#ff681b" d="M69 9q5-1 11-1v35l-5.5-4-5.5 5Z" />
          <path fill="none" stroke="#c1c8d2" strokeWidth="2.5" strokeLinecap="round" d="M23 22q10 0 20 5m-20 2q10 0 20 5m-20 2q7 0 13 3" />
        </>
      )}
    </svg>
  );
}
