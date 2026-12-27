import Image from "next/image";
import { cn } from "@/lib/utils";

/** These are full compositions, reserved for the editorial space beside copy. */
const drawings = {
  list: "campus", essay: "essay", sat: "layers", compare: "scales",
  cost: "receipt", gpa: "calculator", english: "voices", rounds: "deadlines", grader: "lens",
} as const;
export type ArtId = keyof typeof drawings;

export const TOOL_ART: Record<string, ArtId> = {
  "/tools/gpa-converter": "gpa",
  "/tools/english-converter": "english",
  "/tools/round-checker": "rounds",
  "/tools/essay-grader": "grader",
};

export function EditorialArt({ id, className }: { id: ArtId; className?: string }) {
  return (
    <Image alt="" src={`/review-art/${drawings[id]}.svg`} width={400} height={240}
      className={cn("h-auto shrink-0 select-none", className)} draggable={false} />
  );
}
