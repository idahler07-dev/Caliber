import type { Icon } from "@/components/ui/icons";

// Draw the negative space into the silhouette so it also works on tinted tabs.
function symbol(path: string, accent?: string): Icon {
  return function SymbolIcon({ size = 24, filled, className, ...props }) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="currentColor" fillRule="evenodd" aria-hidden="true" {...props}>
        <path d={path} />
        {accent && <path d={accent} fill={filled ? "var(--brand)" : "currentColor"} />}
      </svg>
    );
  };
}

export const Home = symbol("M10.5 2.4q1.5-1.3 3 0l9 8q1.7 2.1-1.6 2.6v6q0 3-3 3h-3V16a2.9 2.9 0 0 0-5.8 0v6h-3q-3 0-3-3v-6Q0 12.5 1.5 10.4Z");
export const Campus = symbol("M11 1.8q1-.6 2 0L22 7q1.8 2-1 2H3Q.2 9 2 7ZM4 10h3.5v8H4zm6.25 0h3.5v8h-3.5zm6.25 0H20v8h-3.5Z", "M3 19h18a1.5 1.5 0 0 1 0 3H3a1.5 1.5 0 0 1 0-3");
export const Checklist = symbol("M6 4v1q0 2 2 2h8q2 0 2-2V4q3 0 3 3v12q0 4-4 4H7q-4 0-4-4V7q0-3 3-3Zm4.5 11-2-2a1.2 1.2 0 0 0-1.7 1.7l2.9 2.9q.8.8 1.7 0l6-6a1.2 1.2 0 0 0-1.7-1.7Z", "M9 3a3 3 0 0 1 6 0h.5a1.4 1.4 0 0 1 0 2.8h-7a1.4 1.4 0 0 1 0-2.8Z");
export const Pen = symbol("M6.5 6h11l3 7q.5 1-.5 2l-7.2 8v-8.3a2.4 2.4 0 1 0-1.6 0V23L4 15q-1-1-.5-2Z", "M7 1h10a1.8 1.8 0 0 1 0 3.6H7A1.8 1.8 0 0 1 7 1");
export const Wallet = symbol("M21 10h-4a4 4 0 0 0 0 8h4q0 4-4 4H6q-5 0-5-5V7q0-5 5-5h10q5 0 5 5ZM6 4.5a1.25 1.25 0 0 0 0 2.5h12q0-2.5-2.5-2.5Z", "M17 11.3h5q1 0 1 1v3.4q0 1-1 1h-5a2.7 2.7 0 0 1 0-5.4Z");
export const Book = symbol("M11.1 5.4Q7.6 2.8 2.5 3 1 3 1 4.6v13q0 1.4 1.5 1.4 4.6-.2 8.6 2.2ZM12.9 5.4Q16.4 2.8 21.5 3 23 3 23 4.6v13q0 1.4-1.5 1.4-4.6-.2-8.6 2.2Z");
export const Chat = symbol("M10 2h4a9 9 0 0 1 0 18h-4l-5.3 2.7Q3 23.5 3.4 21l.8-3.1A9 9 0 0 1 10 2ZM8 9v4a1.35 1.35 0 0 0 2.7 0V9A1.35 1.35 0 0 0 8 9Zm5.3 0v4a1.35 1.35 0 0 0 2.7 0V9a1.35 1.35 0 0 0-2.7 0Z");
export const Search = symbol("M16 18a9.2 9.2 0 1 1 2-2l4.4 4.4a1.5 1.5 0 0 1-2.1 2.1ZM4 10.4a6.4 6.4 0 1 0 12.8 0 6.4 6.4 0 1 0-12.8 0");
