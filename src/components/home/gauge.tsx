import { useId } from "react";

export function Gauge({
  value,
  expanded = false,
}: {
  value: number | null;
  expanded?: boolean;
}) {
  const id = useId();
  const angle = ((value ?? 1000) - 1000) * 0.15;
  const paint = (name: string) => `url(#${id}-${name})`;
  return (
    <svg viewBox="0 0 420 244" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id={id + "-rim"} x2="0" y2="1">
          <stop stopColor="#b1aca5" />
          <stop offset=".48" stopColor="#eff0ef" />
          <stop offset="1" stopColor="#bab5af" />
        </linearGradient>
        <linearGradient id={id + "-hot"}>
          <stop stopColor="#ffa347" />
          <stop offset=".58" stopColor="#ff7219" />
          <stop offset="1" stopColor="#f45208" />
        </linearGradient>
        <linearGradient id={id + "-steel"} x1="0" y1="0" x2=".8" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".3" stopColor="#c1bcb6" />
          <stop offset=".54" stopColor="#f4f4f1" />
          <stop offset="1" stopColor="#928d87" />
        </linearGradient>
        <linearGradient id={id + "-cap"} x2=".4" y2="1">
          <stop stopColor="#5d5952" />
          <stop offset="1" stopColor="#1a1817" />
        </linearGradient>
        <radialGradient id={id + "-shade"}>
          <stop stopColor="#593513" stopOpacity=".24" />
          <stop offset="1" stopColor="#593513" stopOpacity="0" />
        </radialGradient>
        <mask id={id + "-slots"}>
          <path
            d="M32 202A178 178 0 0 1 388 202"
            stroke="white"
            strokeWidth="22"
          />
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              d="M210 10V38"
              transform={`rotate(${(i + 1) * 15 - 90} 210 202)`}
              stroke="black"
              strokeWidth="3.5"
            />
          ))}
        </mask>
      </defs>
      {!expanded && (
        <g stroke="#d88642" strokeWidth="1.6">
          <circle cx="210" cy="202" r="204" opacity=".22" />
          <circle cx="210" cy="202" r="225" opacity=".14" />
          <circle cx="210" cy="202" r="246" opacity=".08" />
        </g>
      )}
      <path
        d="M17 202A193 193 0 0 1 403 202"
        stroke={paint("rim")}
        strokeWidth="2.5"
      />
      <g mask={paint("slots")}>
        <path
          d="M32 202A178 178 0 0 1 388 202"
          stroke="#383531"
          strokeWidth="22"
        />
        <path
          d="M32 202A178 178 0 0 1 388 202"
          pathLength="1200"
          strokeDasharray="1200 1200"
          strokeDashoffset={1600 - (value ?? 400)}
          stroke={paint("hot")}
          strokeWidth="22"
        />
        <path
          d="M24 202A186 186 0 0 1 396 202"
          stroke="#fff"
          strokeOpacity=".32"
          strokeWidth="2"
        />
      </g>
      {Array.from({ length: 61 }, (_, i) => {
        const major = i % 10 === 0,
          mid = i % 5 === 0;
        const deg = i * 3 - 90,
          radians = (deg * Math.PI) / 180;
        return (
          <g key={i}>
            <path
              transform={`rotate(${deg} 210 202)`}
              d={`M210 43v${major ? 21 : mid ? 15 : 8}`}
              stroke={major || mid ? "#2f2d2a" : "#8c8e90"}
              strokeWidth={major ? 5 : mid ? 3.5 : 2}
            />
            {expanded && major && (
              <text
                x={210 + Math.sin(radians) * 115}
                y={207 - Math.cos(radians) * 115}
                fill="#4c4843"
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
      <ellipse cx="211" cy="208" rx="49" ry="29" fill={paint("shade")} />
      {value !== null && (
        <g transform={`rotate(${angle} 210 202)`}>
          <path
            d="M201 205L210 58L220 205Z"
            fill="#683e22"
            opacity=".14"
            transform="translate(4 4)"
          />
          <path d="M200 204L209 57Q210 53 211 57L220 204Z" fill="#ff7620" />
          <path d="M210 56L220 204H210Z" fill="#dc4205" />
          {expanded && (
            <g data-handle="">
              <circle
                cx="210"
                cy="24"
                r="15"
                fill="#ff630c"
                stroke="#fff"
                strokeWidth="4"
              />
              <circle cx="210" cy="24" r="5" fill="#fff" />
            </g>
          )}
        </g>
      )}
      <circle
        cx="210"
        cy="202"
        r="24"
        fill={paint("steel")}
        stroke="#97928c"
        strokeWidth="1.5"
      />
      <circle
        cx="210"
        cy="202"
        r="18.5"
        fill={paint("cap")}
        stroke="#181615"
        strokeWidth="2"
      />
      <circle cx="210" cy="202" r="12" stroke="#79746e" strokeWidth="1.3" />
      <circle cx="210" cy="202" r="6" fill="#ff7217" />
    </svg>
  );
}
