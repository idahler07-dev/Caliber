function Voices({ active, small }: { active: boolean; small: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 176 128" className={small ? "size-11 shrink-0" : "w-[24%] max-w-24 shrink-0"}>
      <defs>
        <linearGradient id="voices-back" x2=".35" y2="1">
          <stop stopColor="#54504b" />
          <stop offset="1" stopColor="#242321" />
        </linearGradient>
        <linearGradient id="voices-front" x2=".25" y2="1">
          <stop stopColor="#ff9840" />
          <stop offset="1" stopColor="var(--brand)" />
        </linearGradient>
        <path id="voice-reply" d="M99 12h47q20 0 20 20v21q0 15-14 19v11q0 6-5 3l-18-13H99q-20 0-20-20V32q0-20 20-20Z" />
        <path id="voice-main" d="M32 28h54q24 0 24 24v22q0 22-24 22H52l-20 14q-6 4-6-3V95Q8 92 8 74V52q0-24 24-24Z" />
      </defs>
      <ellipse cx="82" cy="118" rx="59" ry="5" fill="var(--ink)" opacity=".07" />
      <g transform="rotate(8 123 43)">
        <use href="#voice-reply" y="6" fill="var(--ink)" />
        <use href="#voice-reply" fill="url(#voices-back)" />
        <path d="M116 42v3m10-10v17m10-24v30m10-20v10" stroke="white" strokeWidth="5" strokeLinecap="round" />
      </g>
      <g transform="rotate(-7 59 64)">
        <use href="#voice-main" y="7" fill="var(--brand-deep)" />
        <use href="#voice-main" fill="url(#voices-front)" />
        <path d="M17 51q0-15 16-15h40" fill="none" stroke="white" strokeOpacity=".34" strokeWidth="4" strokeLinecap="round" />
        {[35, 59, 83].map((x, i) => (
          <g key={x} opacity={active ? 1 : 0.45} className="motion-safe:transition-opacity" style={{ transitionDelay: i * 60 + "ms" }}>
            <circle cx={x} cy="66" r="8" fill="var(--brand-deep)" opacity=".6" />
            <circle cx={x} cy="63" r="8" fill="white" />
          </g>
        ))}
      </g>
    </svg>
  );
}

function BalanceScales({ small }: { small: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 194" className={small ? "size-11 shrink-0" : "w-[42%] max-w-48 shrink-0"}>
      <defs>
        <linearGradient id="gpa-steel" x2=".25" y2="1">
          <stop stopColor="#53504b" />
          <stop offset="1" stopColor="#242321" />
        </linearGradient>
        <linearGradient id="gpa-enamel" x2=".25" y2="1">
          <stop stopColor="#ff9840" />
          <stop offset="1" stopColor="var(--brand)" />
        </linearGradient>
        <path id="gpa-pan" d="M-39 110h78q6 0 4 7c-10 34-76 34-86 0q-2-7 4-7Z" />
      </defs>
      <ellipse cx="120" cy="180" rx="78" ry="7" fill="var(--ink)" opacity=".08" />
      <g fill="url(#gpa-steel)">
        <rect x="109" y="9" width="22" height="161" rx="11" />
        <path d="M94 167q15-6 15-31h22q0 25 15 31Z" />
        <rect x="65" y="161" width="110" height="20" rx="10" fill="var(--ink)" />
        <rect x="65" y="157" width="110" height="18" rx="9" />
        {[50, 190].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d="M-32 112 0 39l32 73" stroke="#383633" strokeWidth="8" strokeLinejoin="round" fill="none" />
            <use href="#gpa-pan" y="6" fill="var(--brand-deep)" />
            <use href="#gpa-pan" fill="url(#gpa-enamel)" />
            <path d="M-33 116h55" stroke="white" strokeOpacity=".38" strokeWidth="4" strokeLinecap="round" />
          </g>
        ))}
        <rect x="32" y="32" width="176" height="18" rx="9" fill="var(--ink)" />
        <rect x="32" y="28" width="176" height="17" rx="8.5" />
        <circle cx="120" cy="39" r="24" />
        <circle cx="120" cy="41" r="15" fill="var(--brand-deep)" />
        <circle cx="120" cy="37" r="15" fill="url(#gpa-enamel)" />
        <path d="M112 35q1-6 8-7" fill="none" stroke="white" strokeOpacity=".45" strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

type Tool = "english" | "gpa" | "rounds" | "essay" | "sat-check";

export function ConverterArt({ name, small = false, active = true }: {
  name: Tool;
  small?: boolean;
  active?: boolean;
}) {
  if (name === "english") return <Voices active={active} small={small} />;
  if (name === "gpa") return <BalanceScales small={small} />;
  return (
    <svg aria-hidden="true" className="size-11 shrink-0" viewBox="0 0 80 80" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id={name + "-orange"} x2=".25" y2="1">
          <stop stopColor="#ff9840" />
          <stop offset="1" stopColor="var(--brand)" />
        </linearGradient>
        <linearGradient id={name + "-ink"} x2=".25" y2="1">
          <stop stopColor="#53504b" />
          <stop offset="1" stopColor="#242321" />
        </linearGradient>
      </defs>
      {name === "rounds" && (
        <g transform="rotate(-6 40 40)">
          <rect x="9" y="16" width="62" height="56" rx="13" fill="var(--ink)" />
          <rect x="9" y="12" width="62" height="55" rx="13" fill="url(#rounds-ink)" />
          <path d="M9 31h62v-7q0-12-13-12H22Q9 12 9 24Z" fill="url(#rounds-orange)" />
          <path d="M25 9v10m30-10v10" stroke="url(#rounds-ink)" strokeWidth="7" />
          <path d="M29 48h22m-8-8 8 8-8 8" fill="none" stroke="white" strokeWidth="6" />
        </g>
      )}
      {name === "essay" && (
        <>
          <rect x="11" y="11" width="49" height="61" rx="11" fill="var(--ink)" />
          <rect x="11" y="7" width="49" height="61" rx="11" fill="url(#essay-ink)" />
          <path d="M23 22h23M23 34h14" stroke="white" strokeWidth="5" />
          <g transform="rotate(38 53 46)">
            <path d="M44 25a9 9 0 0 1 18 0v33l-9 12-9-12Z" fill="var(--brand-deep)" />
            <rect x="44" y="15" width="15" height="42" rx="6" fill="url(#essay-orange)" />
            <path d="M44 55h18l-9 13Z" fill="#ffce91" />
          </g>
        </>
      )}
      {name === "sat-check" && (
        <>
          <circle cx="40" cy="43" r="32" fill="var(--brand-deep)" />
          <circle cx="40" cy="38" r="32" fill="url(#sat-check-orange)" />
          <path d="M23 39l11 11 22-24" stroke="var(--brand-deep)" strokeWidth="10" fill="none" />
          <path d="M23 36l11 11 22-24" stroke="white" strokeWidth="10" fill="none" />
        </>
      )}
    </svg>
  );
}
