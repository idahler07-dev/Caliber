export function ProgressArt() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 230 170"
      className="pointer-events-none absolute -right-2 bottom-0 -z-10 w-[36%] max-w-52 sm:right-[5%]"
    >
      <defs>
        <linearGradient id="prog-ink" x2="1" y2="1">
          <stop stopColor="#526984" />
          <stop offset="1" stopColor="#142031" />
        </linearGradient>
        <linearGradient id="prog-light" x2=".5" y2="1">
          <stop stopColor="#d8e8fc" />
          <stop offset="1" stopColor="#82aff0" />
        </linearGradient>
        <linearGradient id="prog-orange" x2=".8" y2="1">
          <stop stopColor="#ffb369" />
          <stop offset="1" stopColor="#ff641a" />
        </linearGradient>
        <pattern id="prog-grid" width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M22 0H0V22" stroke="#aabbd1" fill="none" opacity=".6" />
        </pattern>
        <radialGradient id="prog-fade">
          <stop offset=".5" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="prog-clip">
          <ellipse cx="120" cy="110" rx="120" ry="110" fill="url(#prog-fade)" />
        </mask>
      </defs>
      <path fill="url(#prog-grid)" mask="url(#prog-clip)" d="M0 0h230v170H0z" />
      <g transform="translate(47 0) skewY(-8)">
        <rect y="128" width="34" height="65" rx="6" fill="url(#prog-ink)" />
        <rect x="48" y="110" width="34" height="90" rx="6" fill="url(#prog-light)" />
        <rect x="96" y="78" width="34" height="132" rx="6" fill="url(#prog-orange)" />
        <path d="M6 130h22m26-18h22m26-32h22" stroke="white" opacity=".55" strokeWidth="2" />
      </g>
      <path
        d="M37 102 87 67l24 7 57-51m-24 1 24-1-3 24"
        stroke="url(#prog-ink)"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
