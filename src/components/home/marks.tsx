import { IconArt } from "@/components/icons/icon-art";

const marks = { colleges: "campus", cal: "chat", roadmap: "flag" } as const;

export function HomeMark({ name }: { name: keyof typeof marks }) {
  return <IconArt name={marks[name]} className="size-6" />;
}
