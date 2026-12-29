import { useId } from "react";

/** One object per topic, with a single moving part and a shared paper palette. */
export function CollegePaper({ kind }: { kind: "application" | "cost" | "catalog" }) {
  const id = useId();
  const [light, dark] = {
    application: ["#668fff", "#2447cb"],
    cost: ["#238880", "#103c51"],
    catalog: ["#8876d6", "#483c94"],
  }[kind];
  const cover = `url(#${id})`;
  return (
    <svg viewBox="0 0 180 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="80%" y2="100%">
          <stop stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      {kind === "application" ? (
        <g transform="rotate(-8 90 60)">
          <path fill="#1c379d" d="M29 49 81 15Q90 9 100 15L151 49V97H29Z" />
          <g data-letter="">
            <path fill="#c3d2fa" d="M45 33Q45 25 53 25H128Q136 25 136 33V92H45Z" />
            <path fill="#fff" d="M46 31Q46 23 54 23H127Q135 23 135 31V92H46Z" />
            <path stroke="#9ab0da" strokeWidth="4" strokeLinecap="round" d="M61 42h26M61 52h43M61 62h33" />
            <path fill="#17786e" d="M108 23h15v24l-7.5-5-7.5 5Z" />
          </g>
          <path fill="#3159d8" d="M29 49 106 89 95 107H42Q29 107 29 94Z" />
          <path fill="#789cff" d="M151 49 75 89 85 107H138Q151 107 151 94Z" />
          <path fill={cover} d="M32 103 80 73Q90 67 101 73L148 103Q145 107 138 107H42Q35 107 32 103Z" />
        </g>
      ) : kind === "cost" ? (
        <g transform="rotate(-6 90 60)">
          <path fill="#143448" d="M25 49Q25 34 40 33L132 24Q141 23 141 33V91H25Z" />
          <g data-note="">
            <g transform="rotate(17 100 34)">
              <rect x="49" y="18" width="96" height="54" rx="5" fill="#5fb295" />
              <rect x="56" y="25" width="82" height="40" rx="3" stroke="#c6f1d8" strokeWidth="2" />
              <circle cx="97" cy="45" r="13" fill="#c6f1d8" />
            </g>
            <g transform="rotate(-12 84 43)">
              <rect x="35" y="20" width="94" height="48" rx="5" fill="#bcf0d4" />
              <path d="M42 54V33Q49 33 49 27H116Q116 33 122 33V54" stroke="#5ab297" strokeWidth="2.5" />
              <circle cx="82" cy="45" r="12" fill="#5ab297" />
            </g>
          </g>
          <path fill={cover} d="M25 42Q28 47 40 47H140Q150 47 150 57V94Q150 105 139 105H38Q25 105 25 92Z" />
          <path stroke="#fff" strokeOpacity=".36" strokeWidth="2" d="M34 53H139" />
          <path fill="#112f45" d="M155 65H127a12 12 0 0 0 0 24h23q5 0 5-5Z" />
          <circle cx="128" cy="77" r="5" fill="#ffbd64" />
        </g>
      ) : (
        <g transform="rotate(4 90 70)">
          <path fill={cover} d="M19 50Q20 43 28 43H152Q160 43 161 50L171 96Q173 105 165 104Q125 98 102 104Q100 110 90 110Q80 110 78 104Q54 98 15 104Q7 105 9 96Z" />
          <path fill="#c7bce5" d="M30 41Q32 33 42 33Q72 32 90 45Q110 29 148 34L163 94Q122 86 94 99Q90 101 86 99Q56 86 17 94Z" />
          <path fill="#e8e4fb" d="M32 39Q57 28 90 45Q117 29 148 34L162 89Q120 73 90 99Q58 73 18 89Z" />
          <path fill="#fffdf7" d="M90 45Q77 23 48 22Q42 22 41 28L28 78Q68 69 90 98Q115 70 153 77L142 30Q109 20 90 45Z" />
          <path stroke="#d7cfe5" strokeWidth="2.6" strokeLinecap="round" d="M50 40Q66 40 79 51M47 51Q66 51 79 62M44 62Q66 62 79 73M90 47Q87 70 90 97" />
          <path data-ribbon="" fill="#fa7447" d="M98 37Q111 24 122 26Q126 26 127 32L136 71L125 65L118 76L110 36Q109 30 98 37Z" />
        </g>
      )}
    </svg>
  );
}
