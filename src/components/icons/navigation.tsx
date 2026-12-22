import type { Icon } from "@/components/ui/icons";

// Keep the silhouette stable when a tab becomes current.
function symbol(path: string, accent?: string): Icon {
  return function SymbolIcon({ size = 24, filled, ...props }) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none"
        stroke="currentColor" strokeWidth={filled ? 2.15 : 1.9}
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
        <path d={path} />
        {accent && <path d={accent} stroke={filled ? "var(--brand)" : "currentColor"} />}
      </svg>
    );
  };
}

export const Home = symbol(
  "M3 10.8Q3 9.4 4.2 8.4L10.4 3Q12 1.6 13.6 3L19.8 8.4Q21 9.4 21 10.8V18Q21 21 18 21H6Q3 21 3 18Z",
  "M9 16.8h6",
);
export const Campus = symbol("M2.5 8 12 3 21.5 8ZM5.5 11v7M12 11v7M18.5 11v7", "M2.5 21h19");
export const Checklist = symbol(
  "M2.5 6.5Q2.5 4 5 4H9L12 7H19Q21.5 7 21.5 9.5V18Q21.5 20.5 19 20.5H5Q2.5 20.5 2.5 18Z",
  "M9 13.7l2.2 2.2 4.3-4.5",
);
export const Pen = symbol("M4.1 15.3 15.8 3.6Q18.1 1.3 20.3 3.6T20.3 8L8.6 19.7 3 21Z", "M14.3 5.1l4.5 4.5");
export const Coin = symbol(
  "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0Z",
  "M14.8 8.6C13 7 9.1 7.4 9.1 9.8C9.1 12.8 15 11.3 15 14.3C15 16.7 11 17.2 9 15.4M12 6.3V7.6M12 16.4V17.7",
);
export const Book = symbol(
  "M12 6Q7.5 3 2.5 4.3v14Q7 17.5 12 20Q17 17.5 21.5 18.3v-14Q16.5 3 12 6Z",
  "M12 6V20",
);
export const Chat = symbol(
  "M10.5 3h3a8.25 8.25 0 1 1 0 16.5h-3L5 22l.8-4A8.25 8.25 0 0 1 10.5 3Z",
  "M9.5 10v2.5M14.5 10v2.5",
);
export const Search = symbol("M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5");
