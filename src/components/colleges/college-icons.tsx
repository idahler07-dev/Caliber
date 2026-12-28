/** Matched small controls for the college detail page. */
function glyph(path: string) {
  return function Icon({ className }: { className?: string }) {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} strokeWidth="2.7" />
      </svg>
    );
  };
}

export const ArrowRight = glyph("M4 12h16m-7-7 7 7-7 7");
export const ArrowLeft = glyph("M20 12H4m7-7-7 7 7 7");
export const Plus = glyph("M4 12h16M12 4v16");
export const ChevronDown = glyph("m5.5 9 6.5 6.5L18.5 9");
export const ExternalLink = glyph("M6 18 18 6M7 6h11v11");
