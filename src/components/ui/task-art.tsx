import Image from "next/image";

export function TaskArt({
  name,
  className,
}: {
  name: "campus" | "reading" | "essay" | "dates" | "aid";
  className?: string;
}) {
  return (
    <Image
      src={`/home-tools/${name}.svg`}
      alt=""
      width={420}
      height={210}
      unoptimized
      className={className}
    />
  );
}
