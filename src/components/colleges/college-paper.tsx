/** The white facts section is the foreground. It hides the base of each drawing. */
export function CollegePaper({ kind }: { kind: "application" | "cost" | "catalog" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 180 120" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {kind === "application" ? (
        <g transform="rotate(9 90 75)">
          <rect x="35" y="23" width="114" height="140" rx="16" fill="#24378f"/>
          <rect x="30" y="20" width="114" height="140" rx="16" fill="#4559d9"/>
          <rect x="40" y="32" width="94" height="128" rx="8" fill="#293da6"/>
          <rect x="40" y="29" width="94" height="128" rx="8" fill="white"/>
          <path fill="#cbd5ff" d="M57 30h60v7a7 7 0 0 1-7 7H64a7 7 0 0 1-7-7Z"/>
          <path fill="#c94b0a" d="M57 27q0-7 7-7h46q7 0 7 7v7q0 6-6 6H63q-6 0-6-6Z"/>
          <path fill="#ff7829" fillRule="evenodd" d="M57 25a7 7 0 0 1 7-7h11a12 12 0 0 1 24 0h11a7 7 0 0 1 7 7v5a6 6 0 0 1-6 6H63a6 6 0 0 1-6-6Zm25-7a5 5 0 1 0 10 0 5 5 0 1 0-10 0"/>
          <path stroke="#ffb476" strokeWidth="3" d="M63 22h12m24 0h12"/>
          <path stroke="#4559d9" strokeWidth="6" d="m53 62 6 6 12-15M53 89l6 6 12-15"/>
          <path stroke="#28355f" strokeWidth="6" d="M83 62h34M83 89h24"/>
        </g>
      ) : kind === "cost" ? (
        <g>
          <path fill="#253687" d="M19 64q0-11 13-14l102-23q13-3 14 10v95H19Z"/>
          <path fill="#788ff4" d="M19 67q0-10 12-13l106-23v51H19Z"/>
          <rect x="25" y="20" width="95" height="70" rx="8" transform="rotate(-12 75 49)" fill="#6379eb"/>
          <path fill="#253687" d="M23 43 116 23l3 12-93 20Z"/>
          <g transform="rotate(13 92 52)">
            <rect x="43" y="19" width="109" height="68" rx="8" fill="#8e9fea"/>
            <rect x="43" y="15" width="109" height="68" rx="8" fill="white"/>
            <rect x="52" y="24" width="91" height="49" rx="5" fill="#dce4ff"/>
            <circle cx="98" cy="48" r="17" fill="#8296ee"/>
          </g>
          <rect x="19" y="58" width="141" height="96" rx="16" fill="#253687"/>
          <rect x="19" y="58" width="136" height="96" rx="16" fill="#4559d9"/>
          <path fill="#647af0" d="M19 74q0-16 16-16h102L61 131H19Z"/>
          <path stroke="#9eafff" strokeWidth="3" d="M24 68q4-7 13-7h99"/>
          <rect x="111" y="81" width="53" height="34" rx="15" fill="#253687"/>
          <rect x="111" y="77" width="53" height="33" rx="15" fill="#ff7829"/>
          <circle cx="128" cy="95" r="7" fill="#cb4c12"/>
          <circle cx="128" cy="93" r="7" fill="#fff4db"/>
          <g transform="translate(-7 60)">
            <path fill="#c94b0a" d="M22 39a29 29 0 1 0 58 0 29 29 0 1 0-58 0"/>
            <circle cx="49" cy="35" r="29" fill="#ff862f"/>
            <circle cx="49" cy="35" r="23" stroke="#ffc27f" strokeWidth="3"/>
            <path stroke="white" strokeWidth="5" d="M57 26c-5-4-16-3-16 3 0 8 16 4 16 12 0 6-11 8-16 3m8-25v4m0 24v4"/>
          </g>
        </g>
      ) : (
        <g>
          <rect x="19" y="31" width="40" height="106" rx="6" fill="#26398a"/>
          <rect x="19" y="31" width="32" height="106" rx="6" fill="#4559d9"/>
          <path stroke="#b5c5ff" strokeWidth="4" d="M24 45h22M24 51h22M24 102h22"/>
          <rect x="59" y="8" width="47" height="129" rx="7" fill="#879ae9"/>
          <rect x="59" y="8" width="39" height="129" rx="7" fill="white"/>
          <path fill="#ff7829" d="M70 8h17v38l-8-6-9 6Z"/>
          <path stroke="#4659d9" strokeWidth="5" d="M70 65h17m-17 10h17"/>
          <g transform="rotate(-18 105 40)">
            <rect x="104" y="32" width="40" height="116" rx="7" fill="#233687"/>
            <rect x="104" y="32" width="33" height="116" rx="7" fill="#6078eb"/>
            <path fill="#3048bb" d="M104 79h33v45h-33Z"/>
            <path stroke="#e7ebff" strokeWidth="5" d="M112 48h17m-17 10h17"/>
            <path fill="#ff9b4e" d="M104 91h33v10h-33Z"/>
          </g>
        </g>
      )}
    </svg>
  );
}
