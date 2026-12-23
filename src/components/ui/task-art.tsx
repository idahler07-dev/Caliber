import styles from "./task-art.module.css";
import Image from "next/image";

export function TaskArt({
  name,
  className,
}: {
  name: "campus" | "reading" | "essay" | "dates" | "aid";
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={className}>
      <span className={styles.art + " " + styles[name]}>
        <Image
          src={`/home-tools/${name}.svg`}
          alt=""
          width={420}
          height={210}
          unoptimized
        />
      </span>
    </span>
  );
}
