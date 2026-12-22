import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ILLUSTRATIONS } from "@/lib/illustrations";
import { ORG_LOGOS, orgNotAffiliated } from "@/lib/org-logos";

const root = path.resolve(__dirname, "../..");
const pub = (p: string) => path.join(root, "public", p);

// The colours the illustrations may use (design/illustrations/build.mjs): the brand palette and the fit dots.
const themeCss = fs.readFileSync(path.join(root, "src/app/tokens.css"), "utf8");
const PALETTE = new Set(["none", ...["art-ink", "brand", "tint-mist", "surface", "art-blue", "line-strong", "bad", "warn", "ok"].map(name => themeCss.match(new RegExp("--" + name + ": (#[a-f0-9]{6});"))?.[1])]);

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

describe("card artwork", () => {
  it.each(["flight", "study", "application"])("%s is self-contained vector art", (name) => {
    const svg = fs.readFileSync(pub(`scenes/${name}.svg`), "utf8");
    expect(svg).toContain('aria-hidden="true"');
    expect(svg).toMatch(/viewBox="0 0 \d+ \d+"/);
    expect(svg).not.toMatch(/<(image|script|text|foreignObject)\b|data:|href="(?!#)/i);
    for (const [, id] of svg.matchAll(/(?:href="|url\()#([\w-]+)/g)) {
      expect(svg).toContain(`id="${id}"`);
    }
    if (svg.includes("@keyframes")) expect(svg).toContain("prefers-reduced-motion: no-preference");
  });
});
