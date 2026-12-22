// Static assets for <Illustration>. Reuse the paths used by the app and the landing page.
import fs from "node:fs";

const root = new URL("../../", import.meta.url);
const read = (name) => fs.readFileSync(new URL(name, root), "utf8");
const symbols = JSON.parse(read("src/components/icons/symbols.json"));
const css = read("src/app/tokens.css");
function token(name) {
  const value = css.match(new RegExp("--" + name + ": (#[a-f0-9]{6});"))?.[1];
  if (!value) throw new Error("Missing illustration color " + name);
  return value;
}

const states = {
  book: "book", chart: "chart", compare: "compare", costs: "cost", done: "done",
  error: "error", essay: "essay", locked: "lock", private: "private", saved: "list",
  schedule: "calendar", search: "explore", tests: "checklist",
};
for (const [state, name] of Object.entries(states)) {
  const [base, accent] = symbols[name];
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" fill-rule="evenodd">',
    `  <path fill="${token("art-ink")}" d="${base}"/>`,
    ...(accent ? [`  <path fill="${token("brand")}" d="${accent}"/>`] : []),
    "</svg>",
    "",
  ].join("\n");
  const path = new URL(`public/illustrations/${state}.svg`, root);
  if (process.argv.includes("--check")) {
    if (fs.readFileSync(path, "utf8") !== svg) throw new Error(`Rebuild ${state}.svg`);
  } else {
    fs.writeFileSync(path, svg);
  }
}
