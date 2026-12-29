/** Small editorial illustrations. Moving parts stay within the artwork's viewBox. */
export function CollegePaper({ kind }: { kind: "application" | "cost" | "catalog" }) {
  return (
    <svg viewBox="0 0 180 120" fill="none" aria-hidden="true">
      {kind === "application" ? (
        <g transform="translate(15 1) rotate(-7 75 64)">
          <path fill="#1838ba" d="M15 47 65 14Q76 6 87 14L136 47V98H15Z" />
          <g data-letter="">
            <path fill="#cad6ff" d="M34 33Q34 24 44 24H110Q119 24 118 34L115 88H33Z" />
            <path fill="white" d="M34 32Q33 22 44 22L108 20Q118 20 118 30L115 86H35Z" />
            <path d="m60 49 11 11 22-24" stroke="#049963" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <path fill="#1948e4" d="M15 47 91 91 78 112H31Q15 112 15 98Z" />
          <path fill="#5884ff" d="M136 47 62 91 76 112H121Q136 112 136 97Z" />
          <path fill="#3063ff" d="M18 106Q41 86 61 77Q76 69 91 77Q112 87 133 106Q130 112 120 112H31Q22 112 18 106Z" />
        </g>
      ) : kind === "cost" ? (
        <g>
          <path d="M139 66C169 81 177 43 157 49C150 52 152 60 158 59" stroke="#f36747" strokeWidth="5.5" strokeLinecap="round" />
          <path fill="#ed573e" d="M49 81H68V109H50Q44 109 46 101Z" />
          <path fill="#ff8665" d="M28 55Q38 55 46 45L45 27Q45 14 58 17Q67 19 72 26C110 17 144 30 151 58Q155 76 142 91L134 108Q133 113 125 113Q117 113 115 110L112 102Q94 105 78 102L73 111Q71 114 63 113Q55 113 55 107L55 99Q35 91 29 80C9 80 10 54 28 55Z" />
          <path fill="#f46443" d="M46 45 46 25Q53 23 60 38Q51 40 46 45M78 102C83 92 130 101 150 55Q157 73 142 91L134 108Q133 113 125 113Q117 113 115 110L112 102Q94 105 78 102Z" />
          <path d="M78 33Q94 27 113 32" stroke="#962f27" strokeWidth="5" strokeLinecap="round" />
          <g data-coin="">
            <path fill="#ffcb41" d="M83 33C70 16 92 -5 107 6Q118 13 105 33Q94 31 83 33Z" />
            <path fill="#ffa90e" d="M89 32C82 20 98 1 107 6Q118 13 105 33Q94 31 89 32Z" />
          </g>
          <ellipse cx="66" cy="73" rx="9" ry="6" fill="#f86647" />
          <path d="M45 64C47 55 56 55 57 64M31 82Q40 82 44 76" stroke="#702423" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M21 65v5m7-5v5" stroke="#ca432d" strokeWidth="3.6" strokeLinecap="round" />
        </g>
      ) : (
        <g transform="rotate(4 90 70)">
          <g data-leaves="" fill="#309568">
            <path d="M134 44Q137 23 146 13M134 43Q134 31 127 25M134 43Q141 35 153 33" stroke="#248358" strokeWidth="3" />
            <path d="M141 23Q132 8 153 1Q158 18 141 23M132 33Q116 31 119 13Q134 16 132 33M142 37Q150 22 165 29Q159 42 142 37" />
          </g>
          <path fill="#39318f" d="M19 52Q20 45 28 45H152Q160 45 161 52L171 100Q173 109 165 108Q125 102 102 108Q100 114 90 114Q80 114 78 108Q54 102 15 108Q7 109 9 100Z" />
          <path fill="#efc78d" d="M30 44Q32 36 42 36Q72 35 90 48Q110 32 148 37L163 97Q122 89 94 102Q90 104 86 102Q56 89 17 97Z" />
          <path fill="#ffe6bd" d="M32 42Q57 31 90 48Q117 32 148 37L162 92Q120 76 90 102Q58 76 18 92Z" />
          <path fill="#fffaf0" d="M90 48Q77 26 48 25Q42 25 41 31L28 81Q68 72 90 101Q115 73 153 80L142 33Q109 23 90 48Z" />
          <path fill="#f6d7a7" d="M90 48Q86 70 90 101Z" stroke="#f6d7a7" strokeWidth="1.2" />
          <path fill="#ff6640" d="M98 40Q111 27 122 29Q126 29 127 35L136 74L125 68L118 79L110 39Q109 33 98 40Z" />
        </g>
      )}
    </svg>
  );
}
