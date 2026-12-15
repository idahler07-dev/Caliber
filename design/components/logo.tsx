import { useId } from "react";
import { LOGO_VIEWBOX, MARK_VIEWBOX, appIconInner, logoInner, markInner, type LogoTone } from "@/lib/caliber-brand";
import { cn } from "@/lib/utils";

/*
 * The markup comes from caliber-brand.ts (static artwork, no user input),
 * shared with the icon generator (brand/make-brand.mjs) so the app and the
 * files match.
 */

type Props = { className?: string; title?: string; tone?: LogoTone };

function useSvgId() {
  return useId().replace(/[^a-zA-Z0-9-]/g, "");
}

function Svg({ viewBox, className, title, html, style }: { viewBox: string; className?: string; title?: string; html: string; style?: React.CSSProperties }) {
  return (
    <svg
      viewBox={viewBox}
      className={cn("shrink-0", className)}
      style={style}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Cal: the cyan C with ink eyes (app icon, favicon, in-product). Not part of the logo. */
export function CaliberMark({ className, title, tone = "light" }: Props) {
  const id = useSvgId();
  return <Svg viewBox={MARK_VIEWBOX} className={cn("h-8 w-auto", className)} title={title} html={markInner(tone, id)} />;
}

/**
 * The logo: "caliber" in SemiBold with a cyan i-dot. Its box is the word
 * itself (ascender to baseline), so `h-5` (20 px) is the header size.
 * `height` (px) sets the height inline instead of a class.
 */
export function CaliberLogo({ className, title = "Caliber", tone = "light", height }: Props & { height?: number }) {
  return <Svg viewBox={LOGO_VIEWBOX} className={cn("h-5 w-auto", className)} style={height ? { height } : undefined} title={title} html={logoInner(tone)} />;
}

/** The app icon tile (cyan squircle, white C). */
export function CaliberAppIcon({ className, title }: { className?: string; title?: string }) {
  const id = useSvgId();
  return <Svg viewBox="0 0 120 120" className={cn("size-10", className)} title={title} html={appIconInner(id)} />;
}
