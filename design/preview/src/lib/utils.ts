import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/*
 * tailwind-merge must know the kit's named type sizes (tokens.css). Without
 * this it reads `text-body` or `text-label` as a colour and drops the real
 * colour next to it, so a button's `text-white` vanishes and its label goes
 * dark on a dark button. The app's own `@/lib/utils` needs the same list.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["overline", "caption", "label", "body-sm", "body", "field", "lead", "title", "h3", "h2", "h1", "display"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
