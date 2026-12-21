// The path crosses (200, 182) in this 500 × 220 scene. Cal shares that anchor.
export function RouteArt() {
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 500 220" preserveAspectRatio="none">
      <circle cx="340" cy="90" r="59" fill="#f9e6c4" />
      <path d="M60 205Q173 66 294 113T500 67V220H60Z" fill="#e1ebe4" />
      <path d="M52 205Q248 80 500 144V220H52Z" fill="#cadcd0" />
      <path d="M500 92Q414 84 334 132T86 194L0 220H500Z" fill="#a8c3b4" />
      <path d="M376 122C458 142 334 131 211 156Q120 174 53 220H326Q234 190 369 165T391 122Z" fill="#fff9ed" />
      <ellipse cx="200" cy="182" rx="43" ry="6" fill="#98794d" opacity=".12" />
      <g fill="#648b7d">
        <path d="M340 125V75h88v50h-28v-18a16 16 0 0 0-32 0v18Z" />
        <path d="M330 68l54-28 54 28Z" />
        <path d="M384 44V13" stroke="#648b7d" strokeWidth="3" />
      </g>
      <path d="M386 13q10-5 19-1t19 0l-6 8 6 8q-10 4-19 0t-19 1Z" fill="#dc702f" />
      <path d="M306 131q-22-3-8-47t18 0q10 43-10 47m161-4q-26-4-10-62t22 0q13 56-12 62" fill="#83a793" />
      <path d="M306 108v34m161-53v51" stroke="#618775" strokeWidth="3" strokeLinecap="round" />
      <path d="M500 158q-68 16-121 62h121Z" fill="#85aa98"/>
    </svg>
  );
}
