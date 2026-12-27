"use client";
/*
 * Renders question text with real math:
 * - Official College Board HTML (inline SVG graphs, data tables, MathML, base64 PNG math)
 *   is sanitized and rendered safely with responsive styles and click/button graph zoom.
 * - Plain-text questions (Caliber Original) pass through `mathRuns` -> KaTeX untouched.
 */
import * as React from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { ZoomIn } from "lucide-react";
import { mathRuns } from "@/lib/sat/math-text";
import { isRichSatHtml, sanitizeSatHtml } from "@/lib/sat/rich-html";
import { cn } from "@/lib/utils";
import { GraphZoomModal } from "./graph-zoom-modal";

type ZoomState = {
  svgHtml?: string | null;
  imgSrc?: string | null;
  imgAlt?: string;
  baseWidth: number;
  baseHeight: number;
};

function namespaceSvgIds(svgHtml: string, prefix: string): string {
  const ids = new Set<string>();
  svgHtml.replace(/\bid\s*=\s*(['"])([^'"]+)\1/g, (_, _quote: string, id: string) => {
    ids.add(id);
    return _;
  });
  if (ids.size === 0) return svgHtml;
  let out = svgHtml;
  for (const id of ids) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out
      .replace(new RegExp(`\\bid\\s*=\\s*(['"])${escaped}\\1`, "g"), `id=$1${prefix}${id}$1`)
      .replace(new RegExp(`url\\(\\s*(['"]?)#${escaped}\\1\\s*\\)`, "g"), `url($1#${prefix}${id}$1)`)
      .replace(new RegExp(`((?:xlink:)?href\\s*=\\s*(['"])#)${escaped}\\2`, "g"), `$1${prefix}${id}$2`);
  }
  return out;
}

export function MathText({
  text,
  className,
  as: Tag = "span",
  ...rest
}: { text: string | null | undefined; className?: string; as?: "span" | "p" | "div" } & Omit<React.HTMLAttributes<HTMLElement>, "children">) {
  const value = text ?? "";
  const isHtml = React.useMemo(() => isRichSatHtml(value), [value]);
  const safeHtml = React.useMemo(() => (isHtml ? sanitizeSatHtml(value) : ""), [isHtml, value]);
  const runs = React.useMemo(() => (isHtml ? [] : mathRuns(value)), [isHtml, value]);
  const hasZoomableGraph = React.useMemo(
    () => isHtml && Tag !== "span" && (/<svg\b/i.test(safeHtml) || /<img\b(?![^>]*class=["'][^"']*math-img)/i.test(safeHtml)),
    [isHtml, Tag, safeHtml],
  );
  const richRef = React.useRef<HTMLDivElement>(null);
  const [zoomState, setZoomState] = React.useState<ZoomState | null>(null);

  function openZoomForElement(el: Element) {
    const rect = el.getBoundingClientRect();
    if (el.tagName.toLowerCase() === "svg") {
      setZoomState({
        svgHtml: namespaceSvgIds(sanitizeSatHtml(el.outerHTML), "sat-zoom-"),
        baseWidth: rect.width || 320,
        baseHeight: rect.height || 240,
      });
    } else if (el.tagName.toLowerCase() === "img") {
      const img = el as HTMLImageElement;
      if (img.classList.contains("math-img")) return;
      setZoomState({
        imgSrc: img.src,
        imgAlt: img.alt || "Graph",
        baseWidth: img.naturalWidth || rect.width || 320,
        baseHeight: img.naturalHeight || rect.height || 240,
      });
    }
  }

  function handleRichClick(e: React.MouseEvent<HTMLElement>) {
    if (!hasZoomableGraph) return;
    const target = e.target as Element | null;
    const svg = target?.closest("svg");
    if (svg && e.currentTarget.contains(svg)) {
      e.preventDefault();
      e.stopPropagation();
      openZoomForElement(svg);
      return;
    }
    const img = target?.closest("img");
    if (img && e.currentTarget.contains(img) && !img.classList.contains("math-img")) {
      e.preventDefault();
      e.stopPropagation();
      openZoomForElement(img);
    }
  }

  function openFirstGraph() {
    const root = richRef.current;
    if (!root) return;
    const target = root.querySelector("svg") ?? root.querySelector("img:not(.math-img)");
    if (target) openZoomForElement(target);
  }

  if (isHtml) {
    // Rich CB HTML can contain <figure>, <svg>, <table>, <p>, and <ul>, which cannot be nested inside <p>.
    const RichTag = Tag === "p" ? "div" : Tag;
    if (!hasZoomableGraph) {
      return (
        <RichTag
          className={cn(Tag === "span" ? "sat-rich sat-rich-inline" : "sat-rich", className)}
          dangerouslySetInnerHTML={{ __html: safeHtml }}
          {...rest}
        />
      );
    }
    return (
      <div>
        <div
          ref={richRef}
          className={cn("sat-rich", className)}
          onClick={handleRichClick}
          dangerouslySetInnerHTML={{ __html: safeHtml }}
          {...rest}
        />
        <button
          type="button"
          onClick={openFirstGraph}
          className="mt-2 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] border border-line bg-surface-2/80 px-2.5 text-[12px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <ZoomIn className="size-3.5" aria-hidden="true" />
          <span>Zoom graph</span>
        </button>
        <GraphZoomModal
          open={zoomState !== null}
          svgHtml={zoomState?.svgHtml}
          imgSrc={zoomState?.imgSrc}
          imgAlt={zoomState?.imgAlt}
          baseWidth={zoomState?.baseWidth ?? 320}
          baseHeight={zoomState?.baseHeight ?? 240}
          onClose={() => setZoomState(null)}
        />
      </div>
    );
  }

  return (
    <Tag className={className} {...rest}>
      {runs.map((r, i) =>
        r.type === "text" ? (
          <React.Fragment key={i}>{r.value}</React.Fragment>
        ) : (
          <span
            key={i}
            className="math-inline"
            // KaTeX output is generated from our own parser, with HTML in the source escaped by KaTeX.
            dangerouslySetInnerHTML={{ __html: katex.renderToString(r.tex, { throwOnError: false, strict: "ignore", output: "htmlAndMathml" }) }}
          />
        ),
      )}
    </Tag>
  );
}
