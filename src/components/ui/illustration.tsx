import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ART } from "./illustration-art";
import { ArtEntry } from "./art-entry";
import styles from "./illustration.module.css";

export type ArtName = keyof typeof ART;
export type ArtTone = "card" | "quiet";

/*
 * Editorial artwork, drawn inline from design/v3/art/editorial (see build.mjs there).
 * It fills its parent's width at 5:3, so nothing shifts while loading. Always decorative.
 * "card" is full colour, for the one main picture of a view. "quiet" is for supporting boxes.
 */
export function Illustration({ name, tone = "card", className }: { name: ArtName; tone?: ArtTone; className?: string }) {
  const art = ART[name];
  const colours: readonly string[] = art[tone];
  return (
    <svg
      viewBox="0 0 400 240"
      aria-hidden="true"
      focusable="false"
      data-art={name}
      className={cn("block aspect-[5/3] h-auto w-full select-none overflow-visible", className)}
      dangerouslySetInnerHTML={{ __html: art.draw.replace(/\{(\d+)\}/g, (_, slot) => colours[Number(slot)]) }}
    />
  );
}

export type ArtCardTone = "paper" | "sand" | "amber" | "graphite";

/* Dark outlines vanish on graphite and the graph's pale axes vanish on paper: use the quiet drawing there. */
function readable(name: ArtName, on: ArtCardTone, wanted: ArtTone): ArtTone {
  if (on === "graphite") return name === "graph" || name === "receipt" ? wanted : "quiet";
  return name === "graph" ? "quiet" : wanted;
}

/*
 * A box with words on the left and the whole drawing on the right.
 * The words get their space first; the drawing takes what is left, up to 48% (feature) or 42% (support).
 */
export function ArtCard({
  art,
  title,
  line,
  action,
  href,
  children,
  size = "support",
  tone = size === "feature" ? "sand" : "paper",
  artTone = size === "feature" ? "card" : "quiet",
  as: Heading = "h2",
  className,
  ...rest
}: Omit<React.ComponentProps<"section">, "title"> & {
  art: ArtName;
  title: React.ReactNode;
  line?: React.ReactNode;
  /** A Button or link. Leave out when the whole card is one link (href). */
  action?: React.ReactNode;
  /** Makes the whole card one link, named by its title. */
  href?: string;
  /** Between the line and the action, such as a progress bar. */
  children?: React.ReactNode;
  size?: "feature" | "support";
  tone?: ArtCardTone;
  artTone?: ArtTone;
  as?: "h1" | "h2" | "h3";
}) {
  const entry = art === "receipt" && size === "feature";
  return (
    <section className={cn(styles.card, className)} data-size={size} data-tone={tone} data-art-entry={entry || undefined} {...rest}>
      <div className={styles.inner}>
        <div className={styles.words}>
          <Heading className={styles.title}>
            {href ? <Link href={href} className={styles.whole}>{title}</Link> : title}
          </Heading>
          {line && <p className={styles.line}>{line}</p>}
          {children && <div className={styles.extra}>{children}</div>}
          {action && <div className={styles.action}>{action}</div>}
        </div>
        <div className={styles.art}>
          <Illustration name={art} tone={readable(art, tone, artTone)} />
        </div>
      </div>
      {entry && <ArtEntry />}
    </section>
  );
}
