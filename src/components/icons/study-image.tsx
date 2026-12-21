import Image from "next/image";

export function StudyImage({ name, className }: {
  name: "folder" | "sunrise" | "scores" | "college" | "cards" | "target";
  className: string;
}) {
  return <Image alt="" unoptimized src={`/study/${name}.webp`} width={320} height={320} className={`pointer-events-none shrink-0 object-contain ${className}`} />;
}
