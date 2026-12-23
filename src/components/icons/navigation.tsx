import type { Icon } from "@/components/ui/icons";

// A filled silhouette stays legible at 20px and communicates selection
// independently of the orange detail. Keep the same footprint in both states.
function symbol(outline: string, solid?: string, detail?: string): Icon {
  return function SymbolIcon({ size = 24, filled, ...props }) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none"
        stroke="currentColor" strokeWidth={1.9}
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
        {filled && solid ? (
          <>
            <path d={solid} stroke="none" fill="currentColor" />
            {detail && <path d={detail} stroke="var(--brand)" strokeWidth={2.2} />}
          </>
        ) : <path d={outline} />}
      </svg>
    );
  };
}

export const Home = symbol(
  "M3 10.8Q3 9.4 4.2 8.4L10.4 3Q12 1.6 13.6 3L19.8 8.4Q21 9.4 21 10.8V18Q21 21 18 21H6Q3 21 3 18ZM9 16.8h6",
  "M2 11q0-2 1.5-3.2l6.4-5.4q2.1-1.8 4.2 0l6.4 5.4Q22 9 22 11v7q0 4-4 4H6q-4 0-4-4Z",
  "M9 17h6",
);
export const Campus = symbol(
  "M2.5 8 12 3 21.5 8ZM5.5 11v7M12 11v7M18.5 11v7M2.5 21h19",
  "M2.3 7.1 11.1 2.4q.9-.5 1.8 0l8.8 4.7q1.6 1.2-.3 1.9H2.6Q.7 8.3 2.3 7.1ZM4 10.5h3V18H4zm6.5 0h3V18h-3zm6.5 0h3V18h-3z",
  "M2.5 21h19",
);
export const Checklist = symbol(
  "M2.5 6.5Q2.5 4 5 4H9L12 7H19Q21.5 7 21.5 9.5V18Q21.5 20.5 19 20.5H5Q2.5 20.5 2.5 18ZM9 13.7l2.2 2.2 4.3-4.5",
  "M1.5 6.5Q1.5 3 5 3h3q1.5 0 2.5 1L12.5 6H19q3.5 0 3.5 3.5V18q0 3.5-3.5 3.5H5q-3.5 0-3.5-3.5Z",
  "M8.5 13.5 11 16l5-5.2",
);
export const Pen = symbol(
  "M4.1 15.3 15.8 3.6Q18.1 1.3 20.3 3.6T20.3 8L8.6 19.7 3 21ZM14.3 5.1l4.5 4.5",
  "M3.2 15 15.3 2.9q3-3 5.7 0t0 5.8L9 20.8 2 22Z",
  "M14.4 5.1l4.5 4.5",
);
const dollar = "M14.8 8.6C13 7 9.1 7.4 9.1 9.8C9.1 12.8 15 11.3 15 14.3C15 16.7 11 17.2 9 15.4M12 6.3V7.6M12 16.4V17.7";
export const Coin = symbol(
  "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0Z" + dollar,
  "M22.5 12a10.5 10.5 0 1 1-21 0 10.5 10.5 0 1 1 21 0Z",
  dollar,
);
export const Book = symbol(
  "M12 6Q7.5 3 2.5 4.3v14Q7 17.5 12 20Q17 17.5 21.5 18.3v-14Q16.5 3 12 6ZM12 6V20",
  "M11 5q-4-2.7-9.5-1.6v16q5-1.1 9.5 1.5ZM13 5q4-2.7 9.5-1.6v16q-5-1.1-9.5 1.5Z",
  "M18 3.7v5",
);
export const Chat = symbol(
  "M10.5 3h3a8.25 8.25 0 1 1 0 16.5h-3L5 22l.8-4A8.25 8.25 0 0 1 10.5 3ZM9.5 10v2.5M14.5 10v2.5",
  "M10.5 2h3a9.25 9.25 0 1 1 0 18.5h-3L5 22.9q-1.3.5-1-1l.7-3.5A9.25 9.25 0 0 1 10.5 2Z",
  "M9.4 10v2.6M14.6 10v2.6",
);
export const Search = symbol("M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5");
