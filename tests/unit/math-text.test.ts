import { describe, expect, it } from "vitest";
import { mathRuns, toTex } from "@/lib/sat/math-text";

const tex = (s: string) => mathRuns(s).filter((r) => r.type === "math").map((r) => (r as { tex: string }).tex);

describe("toTex", () => {
  it("powers, roots and fractions", () => {
    expect(toTex("2^(x + 1) = 32")).toBe("2^{x + 1} = 32");
    expect(toTex("x^{12}")).toBe("x^{12}");
    expect(toTex("sqrt(x + 4)")).toBe("\\sqrt{x + 4}");
    expect(toTex("√36")).toBe("\\sqrt{36}");
    expect(toTex("(x + 1)/(x - 3)")).toBe("\\frac{x + 1}{x - 3}");
    expect(toTex("3/4")).toBe("\\frac{3}{4}");
    expect(toTex("x <= 5")).toBe("x \\le  5");
  });
});

describe("mathRuns", () => {
  it("finds formulas inside prose", () => {
    expect(tex("If 2^(x + 1) = 32, what is the value of x?")).toEqual(["2^{x + 1} = 32", "x"]);
    expect(tex("The function f is defined by f(x) = x^2 - 4x + 3. What is f(5)?")).toEqual(["f", "f(x) = x^2 - 4x + 3", "f(5)"]);
    expect(tex("What is the value of (x + 1)/(x - 3) when x = 5?")).toEqual(["\\frac{x + 1}{x - 3}", "x = 5"]);
  });
  it("leaves prose alone", () => {
    expect(tex("Students may choose and/or combine the options.")).toEqual([]);
    expect(tex("The general store was essential during the 1800s because it sold $20 goods.")).toEqual([]);
    expect(tex("A survey of 300 people found that 42% agreed.")).toEqual([]);
  });
  it("keeps all the text", () => {
    const s = "If 3x + 5 = 20, what is x?";
    const out = mathRuns(s).map((r) => (r.type === "text" ? r.value : "§")).join("");
    expect(out).toContain("If ");
    expect(out).toBe("If §, what is §?");
  });
});

describe("spacing", () => {
  it("keeps the space after a single letter that is not math", () => {
    const runs = mathRuns("To explain how a deep-sea species locates vents.");
    expect(runs.map((r) => (r.type === "text" ? r.value : r.tex)).join("")).toBe(
      "To explain how a deep-sea species locates vents.",
    );
  });
});

describe("variables", () => {
  it("sets a lone variable as math but keeps the words a and i as text", () => {
    expect(tex("what is the value of x?")).toEqual(["x"]);
    expect(tex("Take a look at it.")).toEqual([]);
  });
});

describe("exponents", () => {
  it("raises a whole multi-digit or negative exponent", () => {
    expect(toTex("y = 4(x)^200")).toBe("y = 4(x)^{200}");
    expect(toTex("x^-3")).toBe("x^{-3}");
    expect(toTex("x^2")).toBe("x^2");
  });
});

describe("extended math syntax", () => {
  it("handles trig fractions, superscripts, !=, division, pi, abs, and multi-char subscripts", () => {
    expect(toTex("sin(x)/cos(x)")).toBe("\\frac{sin(x)}{cos(x)}");
    expect(tex("What is x² + x³?")).toEqual(["x^2 + x^3"]);
    expect(tex("Given a != b, solve.")).toEqual(["a \\ne  b"]);
    expect(tex("Compute 6 ÷ 2.")).toEqual(["6 \\div  2"]);
    expect(tex("The circumference is 2π.")).toEqual(["2\\pi "]);
    expect(tex("Solve |x - 3| = 5.")).toEqual(["|x - 3| = 5"]);
    expect(toTex("a_10")).toBe("a_{10}");
  });
});
