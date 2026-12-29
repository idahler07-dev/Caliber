import { useId } from "react";

/** Small symbols share the same rounded tips and a shallow, inset edge. */
function glyph(path: string) {
  return function Icon({ className }: { className?: string }) {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} strokeWidth="3" opacity=".16" transform="translate(0 1)" />
        <path d={path} strokeWidth="2.35" />
      </svg>
    );
  };
}

export const ArrowRight = glyph("M3.5 12h16m-6.75-6.75L19.5 12l-6.75 6.75");
export const ArrowLeft = glyph("M20.5 12h-16m6.75-6.75L4.5 12l6.75 6.75");
export const Plus = glyph("M5 12h14M12 5v14");
export const ChevronDown = glyph("m5.25 9 6 5.75q.75.7 1.5 0l6-5.75");
export const ExternalLink = glyph("M14 4h6v6M20 4 10 14M9 5H6q-2 0-2 2v11q0 2 2 2h11q2 0 2-2v-3");
export const Close = glyph("M5 5l14 14M19 5 5 19");

export function Info() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10.7" r="9" fill="#223884" />
      <circle cx="10" cy="9.5" r="9" fill="#4162cc" />
      <path d="M10 9v5" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <circle cx="10" cy="5.9" r="1.15" fill="white" />
    </svg>
  );
}

export function SectionIcon({ kind }: { kind: "applying" | "aid" | "campus" }) {
  const id = useId();
  const face = `url(#${id})`;
  return (
    <svg width="23" height="23" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2=".2" y2="1">
          <stop stopColor="currentColor" stopOpacity=".74" />
          <stop offset="1" stopColor="currentColor" />
        </linearGradient>
      </defs>
      {kind === "applying" ? (
        <>
          <rect x="4" y="4.5" width="20" height="22" rx="5" fill="currentColor" />
          <rect x="4" y="3" width="20" height="22" rx="5" fill={face} stroke="white" strokeOpacity=".35" />
          <rect x="9" y="1" width="10" height="6" rx="2.5" fill="#fff" />
          <rect x="10" y="1" width="8" height="4.5" rx="2" fill={face} />
          <path d="m9 15 3.4 3.4L19 11" stroke="white" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
        </>
      ) : kind === "aid" ? (
        <>
          <path d="M3 11V8q0-2 3-2.7L19 2q3-.8 3 2.4V11Z" fill="currentColor" />
          <rect x="2" y="7" width="24" height="18" rx="5" fill={face} stroke="white" strokeWidth="1.5" />
          <rect x="16" y="12.5" width="11" height="7" rx="3.5" fill="white" />
          <circle cx="20" cy="16" r="1.6" fill="currentColor" />
        </>
      ) : (
        <>
          <path d="M5 12h4v10H5zm7 0h4v10h-4zm7 0h4v10h-4z" fill={face} />
          <path d="M2 10q0-1 1-1.6l10-6q1-.6 2 0l10 6q1 .6 1 1.6v1H2Z" fill={face} />
          <circle cx="14" cy="7" r="1.6" fill="white" />
          <rect x="2" y="22" width="24" height="3.5" rx="1.75" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
