import { cn } from "@/lib/utils";
import styles from "./print.module.css";

const ink = "var(--print-ink, #142c4d)", blue = "#5f9bfb", orange = "#ff661b", sky = "#c4ddff";

const drawings = {
  campus: <>
    <path fill={sky} d="M8 80V43h104v37z"/>
    <path d="M28 38h64v42H28zM16 80h88v6H16z"/>
    <path fill="var(--print-paper, white)" d="M33 42h8v34h-8zm15 0h8v34h-8zm16 0h8v34h-8zm15 0h8v34h-8z"/>
    <path d="M59 26V6" stroke={ink} strokeWidth="3"/>
    <path fill={orange} d="M60 5q9 5 21 0v12q-12 5-21 0z"/>
    <path d="M16 40 60 19l44 21z"/>
  </>,
  book: <>
    <path d="M5 22q34-3 55 13 21-16 55-13v59q-32-4-55 6Q37 77 5 81z"/>
    <path fill={blue} d="M60 30q18-18 48-19v57q-28 0-48 14z"/>
    <path fill={sky} d="M60 30Q42 12 12 11v57q28 0 48 14z"/>
    <path fill={orange} d="M77 20q8-4 16-6v41l-8-5-8 10z"/>
  </>,
  tools: <>
    <g transform="rotate(-38 60 46)"><path fill={blue} d="M46 0h28v92H46z"/>
    <path d="M46 10h14m-14 11h8m-8 11h14m-14 34h14m-14 11h8" stroke={ink} strokeWidth="3"/></g>
    <g><g transform="rotate(42 60 46)"><path d="M50-3h20v11H50zM50 73h20L60 94z"/><path fill={orange} d="M50 11h20v62H50z"/></g></g>
  </>,
  date: <>
    <path d="M31 18h66l14 62H44z"/>
    <path fill={sky} d="M26 17h72L84 83H12z"/>
    <path fill={orange} d="M26 17h72l-4 19H22z"/>
    <path d="M43 8l-4 17M82 8l-4 17M35 57l11 11 26-23" stroke={ink} fill="none" strokeWidth="7"/>
  </>,
  talk: <>
    <path fill={blue} d="M42 37h46a24 24 0 0 1 0 48H55L40 91z"/>
    <path d="M33 7h27a26 26 0 0 1 0 52H34L12 70l5-16A26 26 0 0 1 33 7z"/>
    <path d="M28 28h36M28 39h21" stroke="white" strokeWidth="5"/>
    <path fill={orange} d="M99 3l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/>
  </>,
  essay: <>
    <path fill={blue} d="M9 19 67 4l17 70-58 14z"/>
    <path fill={ink} d="M29 10h56v73H29z"/>
    <path d="M40 27h34M40 39h25M40 51h19" stroke="white" strokeWidth="4"/>
    <path fill={orange} d="M100 16l12 9-39 51-17 10 5-19z"/>
  </>,
  aid: <>
    <path fill={blue} d="M7 30 87 5l15 52-80 24z"/>
    <path d="M9 34h100v49H9z"/>
    <circle fill={orange} cx="59" cy="58" r="18"/>
    <path d="M17 45h13m57 27h13" stroke="white" strokeWidth="4"/>
  </>,
};
export type PrintName = keyof typeof drawings;

export function Print({ name, className }: { name: PrintName; className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 120 96" fill={ink} className={cn(styles.print, "shrink-0", className)}>{drawings[name]}</svg>;
}
