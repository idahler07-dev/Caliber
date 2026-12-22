import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ILLUSTRATIONS } from "@/lib/illustrations";
import { ORG_LOGOS, orgNotAffiliated } from "@/lib/org-logos";

const root = path.resolve(__dirname, "../..");
const pub = (p: string) => path.join(root, "public", p);

// The colours the scenes may use: the campus scene's sage and sand, ink and the brand orange.
const PALETTE = new Set(["#2f3130", "#485c4a", "#4b4d4a", "#5f7560", "#8b9c88", "#c2410c", "#dcc697", "#dfe5dc", "#e8d5ae", "#ea580c", "#efdfbe", "#f7eeda", "#fffdf8", "none"]);

describe("illustrations", () => {
  it.each(ILLUSTRATIONS)("%s is built, decorative and only uses Caliber's palette", (name) => {
    const svg = fs.readFileSync(pub(`illustrations/${name}.svg`), "utf8");
    expect(svg).toContain('aria-hidden="true"');
    expect(svg).not.toContain("var(");
    const colours = [...svg.matchAll(/(?:fill|stroke)="([^"]+)"/g)].map((m) => m[1].toLowerCase());
    expect(colours.length).toBeGreaterThan(0);
    expect(colours.filter((c) => !PALETTE.has(c))).toEqual([]);
  });
});

describe("organisation logos", () => {
  const sources = fs.readFileSync(pub("brand/orgs/SOURCES.md"), "utf8");

  it.each(Object.entries(ORG_LOGOS))("%s is a PNG of the stated size with its source recorded", (_id, m) => {
    const buf = fs.readFileSync(pub(m.src.replace(/^\//, "")));
    expect(buf.subarray(1, 4).toString()).toBe("PNG");
    expect(buf.readUInt32BE(16)).toBe(m.width);
    expect(buf.readUInt32BE(20)).toBe(m.height);
    expect(sources).toContain(`| ${path.basename(m.src)} |`);
  });

  it("names every owner once in the not-affiliated note", () => {
    expect(orgNotAffiliated(["college-board"])).toBe("Logo belongs to College Board. Caliber is not affiliated with it.");
    expect(orgNotAffiliated(["college-board", "bluebook", "css-profile"])).toBe(
      "Logo belongs to College Board. Caliber is not affiliated with it.",
    );
    expect(orgNotAffiliated(["toefl", "ielts", "duolingo-english-test"])).toBe(
      "Logos belong to ETS, the IELTS partners and Duolingo. Caliber is not affiliated with them.",
    );
  });
});
