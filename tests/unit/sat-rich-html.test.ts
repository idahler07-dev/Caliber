import { describe, expect, it } from "vitest";
import { isPlayableQuestion, isRichSatHtml, sanitizeSatHtml, satHtmlToPlainText } from "@/lib/sat/rich-html";

describe("isRichSatHtml", () => {
  it("keeps plain text and linear math on the KaTeX path", () => {
    expect(isRichSatHtml("If 3x - 5 = 2x + 7, what is x?")).toBe(false);
    expect(isRichSatHtml("x < 5 and y > 2")).toBe(false);
    expect(isRichSatHtml("f(x) = (x^2 + 1)/(x - 3)")).toBe(false);
    expect(isRichSatHtml("")).toBe(false);
    expect(isRichSatHtml(null)).toBe(false);
  });

  it("detects College Board HTML, SVG, table, MathML, and base64 math images", () => {
    expect(isRichSatHtml("<p>Read the passage.</p>")).toBe(true);
    expect(isRichSatHtml('<figure class="image"><svg viewBox="0 0 100 100"></svg></figure>')).toBe(true);
    expect(isRichSatHtml('<math alttext="x squared"><msup><mi>x</mi><mn>2</mn></msup></math>')).toBe(true);
    expect(isRichSatHtml("<table><tr><th>Year</th><th>Value</th></tr></table>")).toBe(true);
    expect(isRichSatHtml('<img class="math-img" src="data:image/png;base64,abc" alt="3/4">')).toBe(true);
  });
  it("requires closing '>' so math comparisons like 'Is x<p true?' stay plain text", () => {
    expect(isRichSatHtml("Is x<p true?")).toBe(false);
    expect(isRichSatHtml("f(x) <p(x) and g(x)> 0")).toBe(false);
  });
});

describe("sanitizeSatHtml", () => {
  it("strips dangerous tags, event handlers, javascript URLs, and external images", () => {
    const dirty =
      '<p onclick="alert(1)">Hello<script>evil()</script><a href="javascript:alert(2)">link</a>' +
      '<img src="https://evil.example/track.png" alt="x">' +
      '<iframe src="https://evil.example"></iframe></p>';
    const clean = sanitizeSatHtml(dirty);
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onclick");
    expect(clean).not.toContain("javascript:");
    expect(clean).not.toContain("evil.example");
    expect(clean).not.toContain("<iframe");
    expect(clean).toContain("<p>Hello");
  });

  it("blocks slash-separated attrs, SVG XSS vectors, style attrs, entity-encoded javascript URLs, and data:image/svg+xml", () => {
    const exploits = [
      "<p/onclick=alert(1)>x</p>",
      "<img/src=x/onerror=alert(1)>",
      '<svg><foreignObject><body onload="alert(1)">hi</body></foreignObject></svg>',
      '<svg><animate onbegin="alert(1)" attributeName="x" dur="1s"/></svg>',
      '<svg><animateTransform onbegin="alert(1)"/></svg>',
      '<svg><set attributeName="onmouseover" to="alert(1)"/></svg>',
      '<svg><image href="javascript:alert(1)"/></svg>',
      '<svg><feImage xlink:href="https://evil.example/x.svg"/></svg>',
      '<svg><use href="#bad"/></svg>',
      '<img src="data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+">',
      '<img src="&#106;avascript:alert(1)">',
      '<img src="java\tscript:alert(1)">',
      '<a href="vbscript:msgbox(1)">bad</a>',
      '<div style="background:url(javascript:alert(1))">ok</div>',
      '<base href="https://evil.example/">',
      '<meta http-equiv="refresh" content="0;url=https://evil.example">',
      '<link rel="stylesheet" href="https://evil.example/a.css">',
      '<form action="https://evil.example"><input name="x"><button>go</button></form>',
      '<svg><path fill="url(https://evil.example/p)" d="M0 0"/></svg>',
      '<svg><script>alert(1)</script><line x1="0" y1="0" x2="5" y2="5"/></svg>',
    ];
    for (const payload of exploits) {
      const clean = sanitizeSatHtml(payload);
      expect(clean, payload).not.toMatch(/\bon[a-z]+\s*=/i);
      expect(clean, payload).not.toMatch(/javascript:|vbscript:|data:image\/svg\+xml/i);
      expect(clean, payload).not.toMatch(/<(?:script|style|iframe|object|embed|foreignobject|form|input|button|image|feimage|use|set|animate|animatetransform|a|link|meta|base)\b/i);
      expect(clean, payload).not.toMatch(/\bstyle\s*=/i);
      expect(clean, payload).not.toContain("evil.example");
    }
  });

  it("preserves safe SVGs, MathML, tables, and base64 PNG math images", () => {
    const safe =
      '<figure><svg viewBox="0 0 10 10" role="img" aria-label="Line graph"><line x1="0" y1="0" x2="10" y2="10" /></svg></figure>' +
      '<math alttext="y = 2x"><mi>y</mi><mo>=</mo><mn>2</mn><mi>x</mi></math>' +
      '<table><thead><tr><th>x</th><th>y</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>' +
      '<img class="math-img" src="data:image/png;base64,iVBORw0KGgo=" alt="3/2">';
    const clean = sanitizeSatHtml(safe);
    expect(clean).toContain("<svg");
    expect(clean).toContain("viewBox=");
    expect(clean).toContain("<math");
    expect(clean).toContain("<table>");
    expect(clean).toContain("data:image/png;base64,");
  });
});

describe("satHtmlToPlainText", () => {
  it("extracts MathML alttext, SVG aria-label, tables as col: val, and decodes entities", () => {
    const html =
      '<figure><svg aria-label="Scatterplot of rainfall"><path d="M0 0" /></svg></figure>' +
      '<p>The graph shows <math alttext="y equals f(x) + 14"><mi>y</mi></math>&rsquo;s trend.</p>' +
      "<table><tr><th>Month</th><th>Rain</th></tr><tr><td>May</td><td>4 in</td></tr></table>";
    const plain = satHtmlToPlainText(html);
    expect(plain).toContain("[Figure: Scatterplot of rainfall]");
    expect(plain).toContain("y equals f(x) + 14");
    expect(plain).toContain("’s trend.");
    expect(plain).toContain("Month: May, Rain: 4 in");
    expect(plain).not.toContain("<svg");
    expect(plain).not.toContain("<table");
  });

  it("preserves math comparisons, row-header tables, mfrac without alttext, and guards out-of-range entities", () => {
    expect(satHtmlToPlainText("If x < 5 and y > 2, find x.")).toBe("If x < 5 and y > 2, find x.");
    expect(satHtmlToPlainText("<table><tr><th>Alpha</th><td>10</td></tr><tr><th>Beta</th><td>20</td></tr></table>")).toBe(
      "[Table: Alpha: 10 | Beta: 20]",
    );
    expect(satHtmlToPlainText("<math><mfrac><mi>x</mi><mn>2</mn></mfrac></math>")).toBe("(x)/(2)");
    expect(() => satHtmlToPlainText("&#x99999999; &#99999999999; ok")).not.toThrow();
    expect(satHtmlToPlainText("&#x99999999; ok")).toBe("ok");
  });

  it("truncates long strings cleanly at word boundaries", () => {
    const out = satHtmlToPlainText("<p>This is a fairly long sentence about algebra and geometry.</p>", 24);
    expect(out.endsWith("…")).toBe(true);
    expect(out.length).toBeLessThanOrEqual(25);
  });
});

describe("isPlayableQuestion", () => {
  it("rejects missing-figure placeholders, whitespace-only HTML, external-only img choices, and empty MCQ choices", () => {
    expect(isPlayableQuestion({ stem: "[Figure/graph shown in College Board ID 05bb1af9]\nWhich equation?", choices: ["A", "B", "C", "D"] })).toBe(false);
    expect(isPlayableQuestion({ stem: "Read", passage: "[Figure/graph shown in College Board ID abc]", choices: ["A", "B", "C", "D"] })).toBe(false);
    expect(isPlayableQuestion({ stem: "<p> &nbsp; </p>", choices: ["1", "2", "3", "4"] })).toBe(false);
    expect(isPlayableQuestion({ stem: "Solve for x", choices: ["<p>&nbsp;</p>", "2", "3", "4"] })).toBe(false);
    expect(
      isPlayableQuestion({
        stem: "Which graph?",
        choices: ['<img src="https://evil.example/a.png" alt="a">', "2", "3", "4"],
      }),
    ).toBe(false);
    expect(isPlayableQuestion({ stem: "Solve for x", choices: ["3", "", "4", "6"] })).toBe(false);
    expect(isPlayableQuestion({ stem: "Solve for x", choices: ["", "", "", ""] })).toBe(false);
    expect(isPlayableQuestion({ stem: "Solve for x", choices: ["1", "2"] })).toBe(false);
  });

  it("accepts clean MCQ, base64 image choices, and SPR grid-in questions", () => {
    expect(isPlayableQuestion({ stem: "If x + 1 = 3, what is x?", choices: ["1", "2", "3", "4"] })).toBe(true);
    expect(isPlayableQuestion({ stem: "If 2x = 8, enter the value of x.", choices: [] })).toBe(true);
    expect(
      isPlayableQuestion({
        stem: "Which expression?",
        choices: ['<img src="data:image/png;base64,iVBORw0KGgo=" alt="">', "2", "3", "4"],
      }),
    ).toBe(true);
  });
});
