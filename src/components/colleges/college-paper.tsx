import { useId } from "react";

/** A single horizon anchors the drawing to the bottom of the heading. */
export function CollegePaper({ kind }: { kind: "application" | "cost" | "catalog" }) {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  return (
    <svg viewBox="0 0 240 150" preserveAspectRatio="xMaxYMax meet" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-sun`} x2="0" y2="1">
          <stop stopColor="#fffbcf" />
          <stop offset="1" stopColor="#ff9652" />
        </linearGradient>
        <linearGradient id={`${id}-ridge`} x2=".2" y2="1">
          <stop stopColor="#c36a9a" />
          <stop offset="1" stopColor="#48306b" />
        </linearGradient>
        <linearGradient id={`${id}-water`} x2="0" y2="1">
          <stop stopColor="#ffc3a0" />
          <stop offset=".36" stopColor="#b679b8" />
          <stop offset="1" stopColor="#46326e" />
        </linearGradient>
        <linearGradient id={`${id}-copper`} x2=".55" y2="1">
          <stop stopColor="#ffb049" />
          <stop offset=".52" stopColor="#e35427" />
          <stop offset="1" stopColor="#a72c47" />
        </linearGradient>
        <linearGradient id={`${id}-paper`} x2="1" y2=".3">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#ffe2c5" />
        </linearGradient>
      </defs>
      {kind !== "cost" && (
        <>
          <path d="M40 62h52m-35-4h23m101-29h48m-38-4h20" stroke="#ffdcc6" opacity=".4" strokeLinecap="round" />
          <circle cx={kind === "application" ? 176 : 139} cy="90" r="36" fill={paint("sun")} />
          <path fill={paint("ridge")} d="M0 112 51 91q9-5 18-2l25 8 26-13q6-3 13 1l39 19 47-36q10-7 21-4v86H0Z" />
          <path fill="#53316a" d="M0 96q15-16 38-9l43 12 36-7 46 18 77-27v67H0Z" />
          <path fill={paint("water")} d="M0 111h240v39H0z" />
          <path d="M117 113h83m-58 4h51m-65 3h45m6 0h15m-54 4h45m-37 4h29m-19 4h25m-20 4h13m-22 5h18" stroke="#ffe3c8" opacity=".8" strokeLinecap="round" />
          <path fill="#2b2152" d="M0 65q30 1 58 26t76 24L0 121Zm240 14q-14-6-24 8-16 27-34 30l58 4Z" />
          <path fill="#1b193e" d="M0 85q36 2 64 24t69 31L0 150Zm240 20q-15-1-29 17t-34 28h63Z" />
        </>
      )}
      {kind === "application" ? (
        <>
          <path data-route="" d="M15 108C89 110 130 74 95 67 67 61 55 110 136 59" stroke="#fff4dc" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="4 5" />
          <g data-letter="">
            <path fill="#ff7125" d="m110 43 100-27-47 74-18-26-10 13-3-23Z" />
            <path fill="#ffebc2" d="m110 43 100-27-78 38Z" />
            <path fill="#c53a21" d="m132 54 78-38-69 43-6 18Z" />
            <path fill={paint("paper")} d="m141 59 69-43-47 74Z" />
            <path fill="#fc9b48" d="m141 59 22 31-18-26-10 13Z" />
          </g>
        </>
      ) : kind === "cost" ? (
        <>
          {/* Engraved curves recall the fine print on a banknote. */}
          <g fill="none" stroke="#ffdb96" strokeWidth=".85">
            {Array.from({ length: 26 }, (_, i) => (
              <path key={i} opacity={.32 + i * .016} d={`M-10 ${92+i*3} C78 ${170-i*2} 112 ${-12+i*8} 250 ${11+i*5}`} />
            ))}
          </g>
          <g transform="translate(182 110) rotate(-15)">
            <g data-note="">
              <circle r="91" fill="#47213d" stroke="#ffc490" strokeWidth="2" />
              <circle r="84" stroke="#f88f58" strokeWidth="5" strokeDasharray="1.3 3.3" />
              <circle r="77" fill={paint("copper")} stroke="#ffdc99" />
              {Array.from({length: 48}, (_, i) => (
                <ellipse key={i} cy="-53" rx="12" ry="22" transform={`rotate(${i*7.5})`} stroke="#fff2b2" strokeWidth=".85" opacity=".78" />
              ))}
              <circle r="51" fill={paint("copper")} stroke="#ffe8b3" strokeWidth="2"/>
              <circle r="46" stroke="#ffebb8" strokeWidth=".8"/>
              <path d="M18-20C3-35-26-23-16-7-11 1 17-2 18 12 19 27-6 32-19 20M0-34v69" stroke="#fff1be" strokeWidth="7" strokeLinecap="round"/>
            </g>
          </g>
        </>
      ) : (
        <>
          {/* A distant campus across the lake, not a depiction of a specific school. */}
          <path fill="#302452" d="m89 86 9-13h133l9 13v27H89Z" />
          <path fill="#af5b68" d="M94 86h140v24H94Z" />
          {[101,112,123,199,210,221].map(x => (
            <path key={x} fill="#ffcf8f" d={`M${x} 90h5v6h-5zm0 10h5v7h-5z`} />
          ))}
          <path fill="#231d3d" d="M147 66v-7h3q0-14 13-21 14 7 14 21h3v7Z" />
          <path stroke="#271f43" strokeWidth="2" d="M163 41V13" />
          <path data-ribbon="" fill="#ff7421" d="M164 13c13-6 16 8 30 3-10 15-19 3-30 9Z" />
          <path fill="#f8ad74" d="M149 64h29v11h-29Z" />
          <path stroke="#382344" strokeWidth="3" d="M154 66v7m6-7v7m7-7v7m6-7v7" />
          <path fill="#3a2243" d="m126 82 37-16 37 16v29h-74Z" />
          <path fill="#ffe3ad" d="m128 82 35-14 35 14v4h-70Z" />
          <path fill="#ee8863" d="m139 81 24-10 24 10Z" />
          {[133,144,155,166,177,188].map(x => (
            <path key={x} fill="#ffdea6" d={`M${x} 86h6v3h-1v17h1v3h-6v-3h1V89h-1Z`} />
          ))}
          <path stroke="#ffdfa4" strokeWidth="2" d="M128 109h70m-75 3h80" />
          <path fill="#211b40" d="M68 116q12-17 33-12t29 11Zm128 0q15-18 44-15v14Z" />
          {[85,95,222,233].map((x,i) => (
            <path key={x} transform={`translate(${x} 111) scale(1 ${i%2 ? 1.1 : .8})`} fill="#231c40" d="M0 0q-12-4 0-40Q12-3 0 0" />
          ))}
        </>
      )}
    </svg>
  );
}
