// Builds public/illustrations/*.svg from the GitLab Pajamas illustrations in ./source,
// Standalone SVGs resolve the same colors as the inline illustrations at build time.
// Run: node design/illustrations/build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, "source");
const out = path.join(here, "..", "..", "public", "illustrations");

const css = fs.readFileSync(path.join(here, "../../src/app/tokens.css"), "utf8");
function token(name) {
  const color = css.match(new RegExp("--" + name + ": (#[a-f0-9]{6});"))?.[1];
  if (!color) throw new Error("Missing illustration color " + name);
  return color;
}

export const PALETTE = {
  "base-fill-color": token("surface-2"),
  "fill-color-default": token("surface"),
  "stroke-color-default": token("art-ink"),
  "stroke-width-default": "2.5",
  "accent-fill-color-subtle": token("tint-mist"),
  "accent-fill-color-strong": token("art-blue"),
  "accent-stroke-color-strong": token("art-ink"),
  "accent-fill-color-orange": token("brand"),
  "accent-stroke-color-orange": token("brand"),
  "accent-fill-color-teal": token("art-blue"),
  "status-fill-color-success": token("ok"),
  "status-fill-color-warning": token("art-apricot"),
  "status-fill-color-neutral": token("art-blue"),
  "status-fill-color-danger": token("bad"),
};

export function theme(svg) {
  return svg
    .replace(/var\(--gl-illustration-([a-z0-9-]+),\s*[^)]+\)/g, (_m, key) => {
      if (!(key in PALETTE)) throw new Error(`No illustration color for --gl-illustration-${key}`);
      return PALETTE[key];
    })
    .replace(/<svg /, '<svg aria-hidden="true" ');
}

fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(src).filter((f) => f.endsWith(".svg")).sort()) {
  fs.writeFileSync(path.join(out, f), theme(fs.readFileSync(path.join(src, f), "utf8")) + "\n");
  console.log("wrote", f);
}
