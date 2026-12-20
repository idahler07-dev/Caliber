"use client";
/*
 * Renders question text with real math (KaTeX): roots, powers, fractions,
 * inequality signs. Plain prose passes through untouched.
 */
import * as React from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { mathRuns } from "@/lib/sat/math-text";

export function MathText({
  text,
  className,
  as: Tag = "span",
  ...rest
}: { text: string | null | undefined; className?: string; as?: "span" | "p" | "div" } & Omit<React.HTMLAttributes<HTMLElement>, "children">) {
  const runs = React.useMemo(() => mathRuns(text ?? ""), [text]);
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
