"use client";
/*
 * Renders question text with real math:
 * - Official College Board HTML (inline SVG graphs, data tables, MathML, base64 PNG math)
 *   is sanitized and rendered safely with responsive styles.
 * - Plain-text questions (Caliber Original) pass through `mathRuns` -> KaTeX untouched.
 */
import * as React from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { mathRuns } from "@/lib/sat/math-text";
import { isRichSatHtml, sanitizeSatHtml } from "@/lib/sat/rich-html";
import { cn } from "@/lib/utils";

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

  if (isHtml) {
    // Rich CB HTML can contain <figure>, <svg>, <table>, <p>, and <ul>, which cannot be nested inside <p>.
    const RichTag = Tag === "p" ? "div" : Tag;
    return (
      <RichTag
        className={cn(Tag === "span" ? "sat-rich sat-rich-inline" : "sat-rich", className)}
        dangerouslySetInnerHTML={{ __html: safeHtml }}
        {...rest}
      />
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
            dangerouslySetInnerHTML={{ __html: katex.renderToString(r.tex, { throwOnError: false, strict: "ignore", output: "html" }) }}
          />
        ),
      )}
    </Tag>
  );
}
