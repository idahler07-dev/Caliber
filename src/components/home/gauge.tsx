import { useId } from "react";

export function Gauge({
  value,
  expanded = false,
}: {
  value: number;
  expanded?: boolean;
}) {
  const id = useId();
  const angle = (value - 1000) * 0.15;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 420 244"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id + "arc"}>
          <stop stopColor="#ffb35d" />
          <stop offset=".55" stopColor="#ff751b" />
          <stop offset="1" stopColor="#ee4900" />
        </linearGradient>
        <linearGradient id={id + "hand"}>
          <stop stopColor="#ed4c07" />
          <stop offset=".5" stopColor="#ff8a24" />
          <stop offset=".51" stopColor="#ff630c" />
          <stop offset="1" stopColor="#dc3e00" />
        </linearGradient>
        <linearGradient id={id + "hub"} x2=".45" y2="1">
          <stop stopColor="#615954" />
          <stop offset=".6" stopColor="#242120" />
          <stop offset="1" stopColor="#161515" />
        </linearGradient>
        <linearGradient id={id + "face"} x2="0" y2="1">
          <stop stopColor="#fffefa" />
          <stop offset="1" stopColor="#ffecd4" />
        </linearGradient>
        <radialGradient id={id + "shade"}>
          <stop stopColor="#753500" stopOpacity=".18" />
          <stop offset="1" stopColor="#b65900" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="210" cy="217" rx="198" ry="13" fill={`url(#${id}shade)`} />
      <path
        d="M29 202A181 181 0 0 1 391 202L391 210H29Z"
        fill={`url(#${id}face)`}
      />
      <path
        d="M32 202A178 178 0 0 1 388 202"
        stroke={`url(#${id}hub)`}
        strokeWidth="15"
        fill="none"
      />
      <path
        d="M32 202A178 178 0 0 1 388 202"
        pathLength="1200"
        strokeDasharray="1200 1200"
        strokeDashoffset={1600 - value}
        stroke={`url(#${id}arc)`}
        strokeWidth="15"
        fill="none"
      />
      <path d="M47 202A163 163 0 0 1 373 202" stroke="#dfd0ba" fill="none" />
      {Array.from({ length: 61 }, (_, i) => {
        const major = i % 10 === 0,
          mid = i % 5 === 0;
        if (!expanded && i % 2 && !mid) return null;
        const radians = ((i * 3 - 90) * Math.PI) / 180;
        return (
          <g key={i}>
            <path
              transform={`rotate(${i * 3 - 90} 210 202)`}
              d={`M210 45v${major ? 19 : mid ? 13 : 7}`}
              stroke={major ? "#252221" : mid ? "#71685f" : "#b5a798"}
              strokeWidth={major ? 3.6 : mid ? 2.4 : 1.6}
            />
            {expanded && major && (
              <text
                x={210 + Math.sin(radians) * 115}
                y={207 - Math.cos(radians) * 115}
                fill="#554e47"
                textAnchor="middle"
                fontSize="14"
                fontWeight="550"
              >
                {400 + 20 * i}
              </text>
            )}
          </g>
        );
      })}
      <g transform={`rotate(${angle} 210 202)`}>
        <path
          d="M201 203L209 51Q210 44 212 51L220 203Z"
          fill="#793b10"
          opacity=".1"
          transform="translate(3 3)"
        />
        <path
          d="M201 202L208 51Q210 43 212 51L219 202Z"
          fill={`url(#${id}hand)`}
        />
        <g data-handle="">
          <circle
            cx="210"
            cy="24"
            r="14"
            fill="#fc630d"
            stroke="#fffdf9"
            strokeWidth="3"
          />
          <circle cx="210" cy="24" r="5.5" fill="#fff" />
        </g>
      </g>
      <circle cx="210" cy="202" r="21" fill="#fff8ee" />
      <circle cx="210" cy="202" r="18" fill={`url(#${id}hub)`} />
      <circle cx="210" cy="202" r="10" fill="#141311" stroke="#726a62" />
      <circle cx="210" cy="202" r="6" fill="#ff7318" />
    </svg>
  );
}
