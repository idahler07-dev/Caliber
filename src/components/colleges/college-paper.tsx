/** Hand-drawn from the three-object study. Each object has a face, a lower edge and a paper layer. */
export function CollegePaper({ kind }: { kind: "application" | "cost" | "catalog" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 104" className="w-[clamp(78px,25cqw,100px)] shrink-0 @3xl:w-[112px]">
      {kind === "application" ? (
        <g transform="rotate(-12 60 54)">
          <path fill="#c5cdfa" d="M10 78h96q9 1 7 10-1 6-10 7H23Q9 94 10 78"/>
          <rect x="9" y="19" width="92" height="72" rx="8" fill="#253686"/>
          <rect x="10" y="19" width="91" height="38" rx="7" fill="#3647bd"/>
          <rect x="26" y="9" width="61" height="60" rx="4" fill="#c4cbef"/>
          <rect x="26" y="7" width="61" height="60" rx="4" fill="#fffdf7"/>
          <path d="M35 15h41M35 22h22" stroke="#34394b" strokeWidth="3.5" strokeLinecap="round"/>
          <rect x="43" y="26" width="49" height="34" rx="3" fill="#dfe3f3"/>
          <rect x="44" y="27" width="49" height="33" rx="3" fill="#fff"/>
          <path d="M51 33h28M51 39h18" stroke="#59617c" strokeWidth="3" strokeLinecap="round"/>
          <path fill="#8395ff" d="M16 44q0-8 7-8h17q4 0 6 5l2 5h57q7 0 5 7l-10 33H17Z"/>
          <path fill="#4659db" d="M16 45q0-7 7-7h16q4 0 6 5 2 5 7 5h54q6 0 4 7l-9 31q-1 5-8 5H22q-6 0-6-7Z"/>
          <g transform="rotate(-26 66 70)">
            <path fill="#23388f" d="M32 77 48 64h41a7 7 0 0 1 0 14H48Z"/>
            <rect x="45" y="60" width="51" height="12" rx="6" fill="#dc5210"/>
            <path fill="#ff802e" d="M45 60h45q6 0 6 6H45Z"/>
            <path fill="#fff4de" d="m32 66 14-6q3 1 3 6 4 1 1 6Z"/>
            <path fill="#30364a" d="m32 66 6-2.6 1 5Z"/>
          </g>
        </g>
      ) : kind === "cost" ? (
        <g transform="rotate(9 60 52)">
          <path fill="#c5cdfa" d="M12 92 34 34l76-1q9 1 4 9L93 78H80L67 99H16Z"/>
          <path fill="#24368a" d="M10 42 109 21v32q0 5-3 9L92 78q-4 4-10 3l-64-6q-8-1-8-9Z"/>
          <path fill="#3549b9" d="M10 41 85 51v30l-67-6q-8-1-8-9Z"/>
          <path fill="#4659db" d="M11 36 30 10q4-6 12-5l59 5q13 1 6 13L89 49q-4 6-13 5l-59-5q-11-1-6-13Z"/>
          <ellipse cx="90" cy="24" rx="7.5" ry="6" fill="#22337f"/>
          <ellipse cx="90" cy="21" rx="7.5" ry="6" fill="#ff792c"/>
          <path fill="#1e2c70" d="M25 32q1-3 4-3l49 4q3 0 2 3l-4 6-55-4Z"/>
          <path fill="#bbc4ec" d="M8 89q8-8 10-35 1-19 15-20l44 3q-6 5-8 20-2 32-8 40L9 94Z"/>
          <path fill="#fffdf7" d="M8 90q6-10 9-37 2-21 17-20l43 4q-10 6-11 28-1 20-7 30l-5-4-5 3-5-4-5 3-5-4-5 3-5-4-5 3-5-4Z"/>
          <path d="M28 48h17m10 0h5M27 58h16m11 0h5M25 68h15m12 0h5" stroke="#41485c" strokeWidth="3.4" strokeLinecap="round"/>
          <path d="M23 75h33" stroke="#939bb2" strokeWidth="1.6"/>
          <path d="M36 82h17" stroke="#ff7025" strokeWidth="4.5" strokeLinecap="round"/>
        </g>
      ) : (
        <g transform="rotate(-12 60 52)">
          <path fill="#c5cdfa" d="M9 76h103l1 12-37 2q-10 7-19 2L20 91Z"/>
          <path fill="#24368a" d="M4 28q0-6 6-6h92q6 0 7 7l6 48q1 9-8 9H75q-8 0-11 3-4 3-10-1l-5-2H15q-6 0-7-7Z"/>
          <path fill="#4659db" d="M5 26q0-7 7-7h89q6 0 7 7l6 48q0 6-7 6H73q-7 0-11 3-3 2-8-1l-7-2H16q-6 0-6-6Z"/>
          <path fill="#b6c2fb" d="M10 21q28-7 46 3 20-12 47-6l6 57q-30-3-49 5-15-8-45-5Z"/>
          <path fill="none" stroke="white" strokeWidth="1.7" d="M15 70q30-3 45 6 18-9 48-6"/>
          <path fill="#fffaf3" d="M10 17q32-10 46 6 14-14 44-10l7 53q-28-3-47 7-14-11-45-7Z"/>
          <path fill="#e7e7f9" d="m56 23 4 50 3-3-4-50Z"/>
          <path d="M21 29q15-3 27 2m-26 8q16-3 27 2M23 49q16-3 24 1m19-19q12-6 26-5M67 41q14-6 25-5M68 51q12-5 22-5" fill="none" stroke="#3d4459" strokeWidth="3.7" strokeLinecap="round"/>
          <path fill="#ff7225" d="M78 14q5-2 12-2l7 63-7-4-5 6Z"/>
        </g>
      )}
    </svg>
  );
}
