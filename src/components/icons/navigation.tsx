import type { SVGProps } from "react";

/*
 * Caliber's own navigation icons: one solid shape each, drawn on a 24 grid with
 * the same soft corners and the same 1.8 cut between parts. They take the text
 * colour, so the current place is orange and the others are graphite.
 * Cal has no icon here: he is always his real face (components/ui/cal).
 */
function solid(d: string) {
  return function NavIcon({ size = 24, ...props }: SVGProps<SVGSVGElement> & { size?: number | string }) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" fillRule="evenodd" aria-hidden="true" {...props}>
        <path d={d} />
      </svg>
    );
  };
}

export const Home = solid(
  "M10.35 2.85A2.6 2.6 0 0 1 13.65 2.85L21.12 8.98A2.4 2.4 0 0 1 22 10.84L22 18.2A3.4 3.4 0 0 1 18.6 21.6L15.6 21.6A0.6 0.6 0 0 1 15 21L15 15.7A1.5 1.5 0 0 0 13.5 14.2L10.5 14.2A1.5 1.5 0 0 0 9 15.7L9 21A0.6 0.6 0 0 1 8.4 21.6L5.4 21.6A3.4 3.4 0 0 1 2 18.2L2 10.84A2.4 2.4 0 0 1 2.88 8.98Z",
);

export const Colleges = solid(
  "M10.98 2.94A2.2 2.2 0 0 1 13.02 2.94L21.27 7.27A1.5 1.5 0 0 1 21.27 9.93L13.02 14.26A2.2 2.2 0 0 1 10.98 14.26L2.73 9.93A1.5 1.5 0 0 1 2.73 7.27ZM5 14.36A0.7 0.7 0 0 1 6.03 13.74L10.88 16.31A2.4 2.4 0 0 0 13.12 16.31L17.97 13.74A0.7 0.7 0 0 1 19 14.36L19 16.73A2.6 2.6 0 0 1 17.61 19.03L14.57 20.64A5.5 5.5 0 0 1 9.43 20.64L6.39 19.03A2.6 2.6 0 0 1 5 16.73Z",
);

export const Apply = solid(
  "M3.4 6.8A3.4 3.4 0 0 1 6.8 3.4L17.2 3.4A3.4 3.4 0 0 1 20.6 6.8L20.6 18.8A3.6 3.6 0 0 1 17 22.4L7 22.4A3.6 3.6 0 0 1 3.4 18.8ZM7.47 15.21A0.7 0.7 0 0 1 7.47 14.22L8.25 13.44A0.7 0.7 0 0 1 9.24 13.44L10.51 14.72A0.3 0.3 0 0 0 10.95 14.71L14.99 10.27A0.7 0.7 0 0 1 16 10.24L16.78 11.02A0.7 0.7 0 0 1 16.79 11.99L11.37 17.79A0.9 0.9 0 0 1 10.08 17.81ZM7.6 2.9A1.7 1.7 0 0 1 9.3 1.2L14.7 1.2A1.7 1.7 0 0 1 16.4 2.9L16.4 3.9A1.7 1.7 0 0 1 14.7 5.6L9.3 5.6A1.7 1.7 0 0 1 7.6 3.9Z",
);

export const Sat = solid(
  "M12.57 5.64A0.5 0.5 0 0 1 13.27 5.64L18.36 10.73A0.5 0.5 0 0 1 18.36 11.43L10.68 19.12A0.9 0.9 0 0 1 10.29 19.35L4.81 20.92A1.4 1.4 0 0 1 3.08 19.19L4.65 13.71A0.9 0.9 0 0 1 4.88 13.32ZM17.09 1.11A2.3 2.3 0 0 1 20.34 1.11L22.89 3.66A2.3 2.3 0 0 1 22.89 6.91L20.41 9.38A0.5 0.5 0 0 1 19.71 9.38L14.62 4.29A0.5 0.5 0 0 1 14.62 3.59Z",
);

export const Search = solid(
  "M1.799999999999999 10.2a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0 -16.8 0ZM4.999999999999999 10.2a5.2 5.2 0 1 0 10.4 0a5.2 5.2 0 1 0 -10.4 0ZM16 14.3A0.6 0.6 0 0 1 16.85 14.3L20.38 17.84A1.8 1.8 0 0 1 20.38 20.38L20.38 20.38A1.8 1.8 0 0 1 17.84 20.38L14.3 16.85A0.6 0.6 0 0 1 14.3 16Z",
);

export const Plus = solid(
  "M9.9 5.1a2.1 2.1 0 0 1 4.2 0V9.9h4.8a2.1 2.1 0 0 1 0 4.2h-4.8v4.8a2.1 2.1 0 0 1-4.2 0v-4.8H5.1a2.1 2.1 0 0 1 0-4.2h4.8Z",
);
