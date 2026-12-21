import { Noto_Serif, Roboto } from "next/font/google";

/* Bluebook's own type: a Noto-style serif for passages, questions and choices,
   a Roboto-style sans for the window chrome. Loaded only where the exam window is used. */
const serif = Noto_Serif({ subsets: ["latin"], style: ["normal", "italic"], variable: "--bb-font-serif", display: "swap" });
const sans = Roboto({ subsets: ["latin"], variable: "--bb-font-sans", display: "swap" });

export const bbFonts = `${serif.variable} ${sans.variable}`;
