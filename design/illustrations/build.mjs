// Builds public/illustrations/*.svg from the GitLab Pajamas illustrations in ./source,
// recoloured to the Quiet kit's graphite greys (src/app/tokens.css). No colour but grey:
// tangerine stays for Cal, the logo and Ask Cal.
// Run: node design/illustrations/build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, "source");
const out = path.join(here, "..", "..", "public", "illustrations");

// Pajamas illustration tokens -> Quiet kit tokens.
export const PALETTE = {
  "base-fill-color": "#f3f3f2", // --tile
  "fill-color-default": "#ffffff", // --background
  "stroke-color-default": "#464644", // --ink-2
  "stroke-width-default": "1.75",
  "accent-fill-color-subtle": "#e4e4e2", // --border
  "accent-fill-color-strong": "#d0d0cd", // --input
  "accent-stroke-color-strong": "#d0d0cd",
  "accent-fill-color-orange": "#d0d0cd",
  "accent-stroke-color-orange": "#d0d0cd",
  "accent-fill-color-teal": "#e4e4e2",
  "status-fill-color-success": "#e4e4e2",
  "status-fill-color-warning": "#d0d0cd",
  "status-fill-color-neutral": "#d0d0cd",
  "status-fill-color-danger": "#d0d0cd",
};

export function theme(svg) {
  return svg
    .replace(/var\(--gl-illustration-([a-z0-9-]+),\s*[^)]+\)/g, (_m, key) => {
      if (!(key in PALETTE)) throw new Error(`No Quiet kit colour for --gl-illustration-${key}`);
      return PALETTE[key];
    })
    .replace(/<svg /, '<svg aria-hidden="true" ');
}

fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(src).filter((f) => f.endsWith(".svg")).sort()) {
  fs.writeFileSync(path.join(out, f), theme(fs.readFileSync(path.join(src, f), "utf8")) + "\n");
  console.log("wrote", f);
}
