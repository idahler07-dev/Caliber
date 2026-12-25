import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(process.cwd(), "src/app/(app)");
const pages = readdirSync(ROOT, { recursive: true, encoding: "utf8" }).filter((f) => f.split(/[\\/]/).pop() === "page.tsx");

// A signed-in page without its own loading file can ignore clicks on links to it.
describe("signed-in pages", () => {
  it("finds the pages", () => expect(pages.length).toBeGreaterThan(20));

  it.each(pages)("%s has a loading file beside it", (page) => {
    expect(existsSync(join(ROOT, dirname(page), "loading.tsx"))).toBe(true);
  });
});
