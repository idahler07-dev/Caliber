import { useId } from "react";

/** Shared light from the upper left. Each scene has one animated detail. */
export function CollegePaper({ kind }: { kind: "application" | "cost" | "catalog" }) {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  return (
    <svg viewBox="0 0 180 120" preserveAspectRatio="xMidYMax meet" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-shade`}>
          <stop stopColor="#141417" stopOpacity=".32" />
          <stop offset="1" stopColor="#141417" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-graphite`} x2=".35" y2="1">
          <stop stopColor="#72727a" />
          <stop offset=".48" stopColor="#404047" />
          <stop offset="1" stopColor="#202024" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x2=".55" y2="1">
          <stop stopColor="#ffd277" />
          <stop offset=".54" stopColor="#ff9d23" />
          <stop offset="1" stopColor="#f2620a" />
        </linearGradient>
        <linearGradient id={`${id}-paper`}>
          <stop stopColor="#fff6e5" />
          <stop offset=".7" stopColor="#fffdf6" />
          <stop offset="1" stopColor="#e5e2dc" />
        </linearGradient>
      </defs>
      <ellipse cx="90" cy="107" rx="87" ry="12" fill={paint("shade")} />
      {kind === "application" ? (
        <>
          <path fill="#141417" d="M26 98 20 36q0-7 7-7h39q4 0 7 4l6 7h61q7 0 6 7l-9 52q-1 7-9 7H35q-8 0-9-8Z" />
          <path fill="#b9b9bf" d="m36 66 9-38 83 3 15 14-15 44Z" />
          <g data-letter="">
            <g transform="matrix(1 .068 -.15 1 55 10)">
              <path fill="#b9b9bf" d="M0 8q0-5 5-5h63l14 14v59H0Z" />
              <path fill={paint("paper")} d="M0 5q0-5 5-5h63l14 14v58H0Z" />
              <path fill="#b9b9bf" d="M68 0v10q0 4 4 4h10Z" />
              <path stroke="#b9b9bf" strokeWidth="4" strokeLinecap="round" d="M28 15h28M28 31h37" />
              <path stroke="#ff7426" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" d="m10 14 3 3 6-7m-9 20 3 3 6-7" />
            </g>
          </g>
          <path fill="#141417" d="M25 98 13 54q-2-7 5-7h40q5 0 9 5l7 8h64q8 0 6 8l-6 30q-1 9-10 9H35q-8 0-10-9Z" />
          <path fill={paint("graphite")} d="M25 96 13 51q-2-7 5-7h40q5 0 9 5l7 8h64q8 0 6 8l-6 31q-1 8-10 8H35q-8 0-10-8Z" />
          <path stroke="#e5e2dc" strokeWidth="2" d="M14 49q0-4 5-4h39q5 0 8 5l7 8h65q5 0 5 4" />
          <path fill="#141417" opacity=".42" d="m89 104 12-18 43-25-6 35q-1 8-10 8Z" />
          <g transform="translate(88 106) rotate(-39)">
            <path fill="#ffd497" d="M0 0 19-9v18Z" />
            <path fill="#f3a65f" d="M0 0 19 3v6Z" />
            <path fill="#141417" d="m0 0 7-3v6Z" />
            <path fill={paint("gold")} d="M19-9h65V9H19Q15 6 19 3q-4-3 0-6-4-3 0-6Z" />
            <path fill="#ffcb64" d="M19-9h65v6H19q-4-3 0-6Z" />
            <path fill="#e6520b" d="M19 3h65v6H19q-4-3 0-6Z" />
            <path fill="#141417" d="M80-9h7V9h-7Z" />
            <path fill="#ff975a" d="M87-9h4q5 0 5 5v8q0 5-5 5h-4Z" />
          </g>
        </>
      ) : kind === "cost" ? (
        <>
          <g transform="rotate(-7 83 65)">
            <rect x="34" y="24" width="99" height="80" rx="9" fill="#19191c" />
            <rect x="34" y="20" width="99" height="81" rx="9" fill={paint("graphite")} />
            <g data-note="">
              <path fill="#c6c4bd" d="M47 16q0-5 5-5h52l16 16v65H47Z" />
              <path fill={paint("paper")} d="M47 13q0-5 5-5h52l16 16v65H47Z" />
              <path fill="#d6d5ce" d="M104 8v12q0 4 4 4h12Z" />
              <path stroke="#37373c" strokeWidth="5" strokeLinecap="round" d="M58 24h26" />
              <path stroke="#aaa9a6" strokeWidth="3" strokeLinecap="round" d="M58 38h18m15 0h16M58 48h22m11 0h16M58 58h13m20 0h16" />
              <path stroke="#d0ccc6" d="M56 67h54" />
              <path stroke="#f56614" strokeWidth="5" strokeLinecap="round" d="M58 77h16" />
            </g>
          </g>
          <ellipse cx="126" cy="106" rx="37" ry="7" fill={paint("shade")} />
          <g transform="translate(36 29) scale(.72) rotate(-14 129 72)">
            <ellipse cx="121" cy="71" rx="30" ry="36" fill="#d7550b" />
            <path fill="#ff9d1e" d="M121 35h8v72h-8q-30 0-30-36t30-36Z" />
            <path stroke="#cc5611" opacity=".6" strokeWidth="2" d="m92 63 9 1m-10 7h9m-8 8 9-1m-6 9 8-2m-4 9 7-3" />
            <ellipse cx="130" cy="71" rx="30" ry="36" fill={paint("gold")} stroke="#ffe1a1" strokeWidth="1.5" />
            <ellipse cx="130" cy="71" rx="24" ry="29" fill={paint("gold")} stroke="#ffdf87" strokeWidth="2.5" />
            <path stroke="#fff7de" strokeWidth="4" strokeLinecap="round" d="M140 63c-3-10-23-9-20 1 2 8 20 6 20 15 0 10-19 10-21 0m11-28v40" />
          </g>
        </>
      ) : (
        <>
          <path fill="#141417" d="M8 95 20 38l70 8 70-8 12 57q1 5-5 5-40-7-67 6-10 6-20 0-27-13-67-6-6 0-5-5Z" />
          {[false, true].map((right) => (
            <g key={String(right)} transform={right ? "translate(180) scale(-1 1)" : undefined}>
              <path fill={paint("graphite")} d="M8 91 20 33q36-8 70 10v61q-29-17-77-8-6 1-5-5Z" />
              <path fill="#b9b9bf" d="M17 89 28 29q36-8 62 10v60q-30-17-73-10Z" />
              <path stroke="#fff8df" strokeWidth="2" d="M18 85q38-8 70 9" />
              <path fill="#ece2cb" d="M20 81 31 25q31-10 59 11v56Q63 73 20 81Z" />
              <path fill={paint("paper")} d="M22 77 33 21q32-10 57 11v60Q66 69 22 77Z" />
              <path stroke="#e2c89d" strokeWidth="1.5" d="M22 77q44-8 68 15" />
              {[0, 1, 2, 3].map((i) => (
                <path key={i} transform={`translate(${-i * 1.7} ${i * 10})`} stroke={i ? "#b9b9bf" : "#72727a"} strokeWidth={i ? 2.6 : 4} strokeLinecap="round" d={i === 3 ? "M43 33q12-2 24 0" : "M43 33q19-3 34 4"} />
              ))}
            </g>
          ))}
          <path fill="#c96924" d="m111 80 14-4-2 23-7 4-7-1Z" />
          <g data-ribbon="">
            <path fill={paint("gold")} d="M110 79q8-3 17-4l4 33-10-6-8 9Z" />
            <path fill="#ffd58a" d="M110 79q8-3 17-4v3q-9 1-17 4Z" />
          </g>
        </>
      )}
    </svg>
  );
}
