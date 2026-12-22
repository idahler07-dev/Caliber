import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "overline",
            "caption",
            "label",
            "body-sm",
            "body",
            "field",
            "lead",
            "title",
            "h3",
            "h2",
            "h1",
            "display",
            "kicker",
            "l-display",
            "l-display-sm",
            "l-h2",
            "l-h2-sm",
            "l-h3",
            "l-h3-sm",
            "l-lead",
            "l-lead-sm",
            "l-num",
            "page",
            "section",
            "card",
            "ui",
            "small",
            "meta",
            "figure",
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
