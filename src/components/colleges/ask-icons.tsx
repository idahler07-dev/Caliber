import type { SVGProps } from "react";

/** Four solid icons of one weight for what a college asks for. */
const solid = (body: React.ReactNode, name: string) => {
  const I = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 28 28" fill="currentColor" {...props}>
      {body}
    </svg>
  );
  I.displayName = name;
  return I;
};
const cut = { fill: "none", stroke: "#fff", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const TestSolid = solid(
  <>
    <rect x="4" y="2.5" width="20" height="23" rx="4.5" />
    <path {...cut} d="M8.5 9.6l1.7 1.7 3-3.3M16.5 9.8h3.4M8.5 17.4l1.7 1.7 3-3.3M16.5 17.6h3.4" />
  </>,
  "TestSolid",
);
export const PenSolid = solid(
  <>
    <path d="M17.6 4.2a3.6 3.6 0 0 1 5.1 0l1.1 1.1a3.6 3.6 0 0 1 0 5.1L11.4 22.800a4 4 0 0 1-1.900 1.070l-5 1.180a1.300 1.300 0 0 1-1.560-1.560l1.180-5a4 4 0 0 1 1.070-1.900z" />
    <path {...cut} d="M15.400 7.600l5 5" />
  </>,
  "PenSolid",
);
export const LetterSolid = solid(
  <>
    <rect x="2.500" y="5" width="23" height="18" rx="4.500" />
    <path {...cut} d="M7 10.200l5.500 4.300a2.400 2.400 0 0 0 3 0L21 10.200" />
  </>,
  "LetterSolid",
);
export const FeeSolid = solid(
  <>
    <path d="M4.500 6A3.500 3.500 0 0 1 8 2.500h12A3.500 3.500 0 0 1 23.500 6v18.300a1 1 0 0 1-1.600.800L19.600 23.400l-2.200 1.700a1 1 0 0 1-1.200 0L14 23.400l-2.200 1.700a1 1 0 0 1-1.200 0L8.400 23.400l-2.300 1.700a1 1 0 0 1-1.600-.800z" />
    <path {...cut} d="M9.500 9h9M9.500 14.500h5" />
  </>,
  "FeeSolid",
);
