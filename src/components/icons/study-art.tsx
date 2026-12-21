/** Simplified vector tracings of the Caliber study illustrations. */
const art = {
  books: (
    <>
      {[17,0].map(y => <g key={y} transform={`translate(0 ${y})`}>
        <path fill={y ? "#aaa69c" : "currentColor"} d="M10 13 39 7q4-1 6 0l14 6v16l-33 6q-3 1-6 0L8 30Q-3 22 10 13"/>
        <path fill="#ffdfc2" d="M27 20 59 14q-2 6 0 12l-32 6q-10-3 0-12"/>
      </g>)}
      <path fill="#ea580c" d="m31 23 9-2v19l-5-4-4 5z"/>
    </>
  ),
  target: (
    <>
      <path d="m13 47-6 13h6l6-10m23 0 6 10h6l-6-13"/>
      <circle cx="30" cy="30" r="26"/><circle cx="30" cy="30" r="20" fill="#ffdfc2"/>
      <circle cx="30" cy="30" r="14" fill="#aaa69c"/><circle cx="30" cy="30" r="7" fill="#ea580c"/>
      <path d="M30 30 52 12" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
      <path d="m45 18 1-8 8-7 1 7 7 2-9 7z" fill="#ea580c"/>
    </>
  ),
  essay: (
    <>
      <path fill="#aaa69c" d="M4 21q26-10 55-1l3 33q-17-2-30 2-13-4-30-2z"/>
      <path fill="#ffdfc2" d="M7 16q15-8 25 1 8-8 25-1l2 32q-17-5-27 3-10-8-27-3z"/>
      <path d="M32 17v33M12 24q8-3 14-1M12 31q8-3 14-1M12 38q8-3 14-1" stroke="#aaa69c" strokeWidth="2" fill="none"/>
      <path fill="#ea580c" d="M40 35 55 10l6 4-16 25z"/>
      <path d="M40 35 38 43l7-4zM56 9q4-8 6 3z"/>
    </>
  ),
  timer: (
    <>
      <path fill="#ffdfc2" d="M13 9h38q0 16-16 23 16 8 16 23H13q0-15 16-23Q13 25 13 9"/>
      <path fill="#ea580c" d="M18 20q7-2 14 0t14-1L32 31zM16 55q16-20 32 0z"/>
      <circle cx="32" cy="35" r="2" fill="#ea580c"/><circle cx="32" cy="41" r="2" fill="#ea580c"/>
      <rect x="10" y="4" width="44" height="6" rx="3"/><rect x="10" y="54" width="44" height="6" rx="3"/>
    </>
  ),
  wallet: (
    <>
      <path d="M9 26 47 17q5-1 6 3l3 16H9z" fill="#aaa69c"/>
      <rect x="4" y="27" width="52" height="33" rx="6"/>
      <rect x="38" y="35" width="22" height="14" rx="6" fill="#ffdfc2"/><circle cx="45" cy="42" r="3"/>
      <circle cx="21" cy="15" r="7" fill="#ea580c"/><circle cx="37" cy="9" r="7" fill="#ea580c"/>
    </>
  ),
  checklist: (
    <g transform="rotate(8 32 32)">
      <rect x="10" y="10" width="44" height="51" rx="6" fill="#aaa69c"/>
      <rect x="14" y="13" width="36" height="44" rx="3" fill="#ffdfc2"/>
      <path fill="#ea580c" d="M20 16V8h6a6 6 0 0 1 12 0h6v8z"/>
      <circle cx="32" cy="8" r="2" fill="#ffdfc2"/>
      <path d="m21 28 5 5 12-11M21 43l5 5 12-11" fill="none" stroke="#ea580c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
  ),
  today: (
    <>
      <path fill="#ea580c" d="M29 19 28 8q4-1 8 0l-1 11zm-9 4-8-9 6-4 5 11zm-5 8L4 29l3-7 10 5zm29-8 8-9-6-4-5 11zm5 8 11-2-3-7-10 5zM17 37a15 15 0 0 1 30 0q-8 1-15 6-7-5-15-6"/>
      <path fill="#ffd6b3" d="M2 44q11-9 28 0l-10 10H2z"/>
      <path fill="#eba574" d="M23 54q22-24 39-10v10z"/>
    </>
  ),
  review: (
    <>
      <path d="M6 17 15 4q1-2 2 0l1 4Q49-6 60 26q0 3-3 1Q43 4 20 15l2 5q0 2-2 1z"/>
      <rect x="29" y="17" width="28" height="37" rx="4" transform="rotate(11 29 17)" fill="#aaa69c"/>
      <g transform="rotate(-9 25 40)">
        <rect x="4" y="26" width="41" height="30" rx="5" fill="#ffdfc2"/>
        <path d="m16 41 6 6 11-12" fill="none" stroke="#dc500a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
    </>
  ),
  calendar: (
    <>
      <path fill="#aaa69c" d="m55 15 7 37q0 4-4 4H40z"/>
      <path fill="#ffdfc2" d="M8 24h47l-5 26q-1 6-7 6H7q-6 0-5-6z"/>
      <path fill="#ea580c" d="m8 24 2-8q1-5 7-5h34q6 0 5 6l-1 7z"/>
      <path d="M20 16V9a3 3 0 0 1 6 0v2m13 5V9a3 3 0 0 1 6 0v2m-27 29 7 7 13-14" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/>
    </>
  ),
  cards: (
    <>
      <rect x="27" y="10" width="34" height="44" rx="5" transform="rotate(12 27 10)" fill="#aaa69c"/>
      <g transform="rotate(-14 25 32)">
        <rect x="7" y="8" width="36" height="46" rx="5" fill="#ffdfc2"/>
        <path fill="#ea580c" d="m25 18 4 8 9 1-7 7 2 9-8-5-8 5 2-9-7-7 9-1z"/>
      </g>
    </>
  ),
  progress: (
    <>
      <rect x="3" y="40" width="15" height="19" rx="2"/>
      <rect x="23" y="32" width="15" height="27" rx="2"/>
      <rect x="43" y="21" width="15" height="38" rx="2"/>
      <path fill="#ea580c" d="M5 32Q30 23 43 10l-4-4 17-3-3 16-5-5Q30 30 6 35q-3 0-1-3"/>
    </>
  ),
  campus: (
    <>
      <path fill="#ea580c" d="M32 5c5-5 8 4 14 0v7c-5 4-9-5-14 0z"/>
      <path d="M31 4h2v13q13 1 15 13H16q2-12 15-13zM13 32h38v5H13zm3 6h5v17h-5zm9 0h5v17h-5zm9 0h5v17h-5zm9 0h5v17h-5zM13 55h38v5H13z"/>
      <path fill="#ffcfaa" d="M1 47q0-10 6-10t6 10a6 6 0 0 1-12 0m50 0q0-10 6-10t6 10a6 6 0 0 1-12 0"/>
      <path d="M6 49h2v11H6zm50 0h2v11h-2z"/>
    </>
  ),
};

export function StudyArt({ name, className }: { name: keyof typeof art; className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" fill="currentColor" className={className}>
      {art[name]}
    </svg>
  );
}
