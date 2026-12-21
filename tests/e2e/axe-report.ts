import type AxeBuilder from "@axe-core/playwright";

type AxeResults = Awaited<ReturnType<AxeBuilder["analyze"]>>;

/** Serious or critical axe violations, each with the elements it found and, for contrast, the colours it measured. */
export function seriousViolations(results: AxeResults): string[] {
  return results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => {
      const nodes = v.nodes.slice(0, 6).map((n) => {
        const d = (n.any[0]?.data ?? {}) as { fgColor?: string; bgColor?: string; contrastRatio?: number };
        const colours = d.fgColor ? ` ${d.fgColor} on ${d.bgColor} = ${d.contrastRatio}` : "";
        return `${n.target.join(" ")}${colours}`;
      });
      return `${v.id}: ${v.help} [${nodes.join(" | ")}]`;
    });
}
