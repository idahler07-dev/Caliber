import { describe, expect, it } from "vitest";
import { countWords, limitState } from "@/lib/essays/text";
import { localFeedback } from "@/lib/essays/feedback";
import { BUILD_TRACKS, PROMPT_CATALOG, findCatalogPrompt, similarPrompts } from "@/lib/essays/prompts";

describe("countWords", () => {
  it("counts like a portal does", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("   \n ")).toBe(0);
    expect(countWords("one")).toBe(1);
    expect(countWords("one  two\nthree\tfour")).toBe(4);
    expect(countWords("well-known  fact")).toBe(2);
  });
});

describe("limitState", () => {
  it("handles no limit, under, near, over", () => {
    expect(limitState(10, null)).toBe("none");
    expect(limitState(100, 650)).toBe("under");
    expect(limitState(600, 650)).toBe("near");
    expect(limitState(650, 650)).toBe("near");
    expect(limitState(651, 650)).toBe("over");
  });
});

describe("prompt catalogue", () => {
  it("has unique keys and 7 Common App + 8 UC prompts", () => {
    const keys = PROMPT_CATALOG.map((p) => p.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(PROMPT_CATALOG.filter((p) => p.storedPlatform === "COMMON_APP")).toHaveLength(7);
    expect(PROMPT_CATALOG.filter((p) => p.storedPlatform === "UC")).toHaveLength(8);
    for (const p of PROMPT_CATALOG.filter((x) => x.storedPlatform !== "OTHER")) expect(p.wordLimit).toBeGreaterThan(0);
  });
  it("finds prompts and similar ones across platforms", () => {
    expect(findCatalogPrompt("ca-2")?.title).toMatch(/setback/i);
    expect(findCatalogPrompt("nope")).toBeUndefined();
    expect(similarPrompts("ca-2").some((p) => p.storedPlatform === "UC")).toBe(true);
  });
  it("has three tracks of five questions", () => {
    expect(BUILD_TRACKS.map((t) => t.id)).toEqual(["roots", "turning-points", "drive"]);
    for (const t of BUILD_TRACKS) expect(t.questions).toHaveLength(5);
  });
});

describe("localFeedback", () => {
  it("asks for more text when the draft is tiny", () => {
    const r = localFeedback("Hello there.");
    expect(r.comments).toHaveLength(1);
    expect(r.summary).toMatch(/not enough text/i);
  });
  it("flags clichés, filler, over-limit, and never returns rewritten essay text", () => {
    const essay =
      "Since I was young I have had a passion for helping people. It is very very very really important to me. ".repeat(6);
    const r = localFeedback(essay, { wordLimit: 50 });
    const groups = new Set(r.comments.map((c) => c.group));
    expect(groups.has("Story")).toBe(true);
    expect(groups.has("Voice")).toBe(true);
    expect(groups.has("Polish")).toBe(true);
    expect(r.comments.some((c) => /over the 50-word limit/.test(c.note))).toBe(true);
    // Every note is an observation/question, never a quoted chunk of the essay body.
    for (const c of r.comments) expect(c.note.length).toBeLessThan(220);
  });
  it("uses only the four groups", () => {
    const r = localFeedback("word ".repeat(300));
    for (const c of r.comments) expect(["Story", "Structure", "Voice", "Polish"]).toContain(c.group);
  });
});

describe("gradeEssayRubric (issue #57)", async () => {
  const { ESSAY_TYPES, gradeEssayRubric, inferEssayType, localFeedback: lf } = await import("@/lib/essays/feedback");
  const strong = `The generator in our building in Tashkent coughed twice and died at 9:40 p.m., three hours before my physics exam. My sister Malika held the flashlight while I copied formulas onto the back of a cereal box.

I used to think studying meant silence and a desk. That night I learned it could also mean my neighbor Rustam knocking with two candles and a question about vectors he could not solve. We worked through his problem first, on the stairs, because the hallway light still ran on the old battery.

By midnight five of us sat on those stairs. I explained torque with a broom; Dilnoza explained it back better than I had. I realized I understood something only after I could hear someone else say it in their own words.

Now I run a Thursday study group at our school library, twelve students every week. When the lights go out, we still meet. What I want from college is the same thing I found on those stairs: people who argue about a problem until it makes sense, and who do not mind that the answer arrives at midnight.`;
  const weak = `Ever since I was young I have had a passion for helping people. I think helping people is very important and it is really something I care about a lot. I want to make a difference in the world and help people. Helping people is basically the most important thing to me. I think that everyone should help people because it is very good. In conclusion I want to help people and make a difference.`;

  it("has six types and six parts that add up to 100", () => {
    expect(ESSAY_TYPES).toHaveLength(6);
    for (const t of ESSAY_TYPES) {
      const r = gradeEssayRubric(strong, t, 650);
      expect(r.dimensions).toHaveLength(6);
      expect(r.dimensions.reduce((n, d) => n + d.max, 0)).toBe(100);
      expect(r.total).toBe(r.dimensions.reduce((n, d) => n + d.score, 0));
      expect(r.total).toBeGreaterThanOrEqual(0);
      expect(r.total).toBeLessThanOrEqual(100);
      for (const d of r.dimensions) {
        expect(d.score).toBeGreaterThanOrEqual(0);
        expect(d.score).toBeLessThanOrEqual(d.max);
        expect(d.tip.length).toBeGreaterThan(10);
      }
    }
  });

  it("scores a specific, reflective draft well above a generic one for every type", () => {
    for (const t of ESSAY_TYPES) {
      const good = gradeEssayRubric(strong, t, 650).total;
      const bad = gradeEssayRubric(weak, t, 650).total;
      expect(good).toBeGreaterThan(bad + 30);
    }
    expect(gradeEssayRubric(strong, "Personal Statement", 650).total).toBeGreaterThanOrEqual(75);
    expect(gradeEssayRubric(weak, "Personal Statement", 650).total).toBeLessThan(50);
  });

  it("rewards the type's own signals", () => {
    const whyUs = `I want to take the Robotics seminar with Professor Lee and join the Solar Car team on your campus. At Carleton, the Writing Program pairs first-years with a tutor, and I would use it every week. Your research lab on water filters is why I first read about the college in 2024.`;
    const asWhyUs = gradeEssayRubric(whyUs, "Why Us", 250).dimensions[0].score;
    const asChallenge = gradeEssayRubric(whyUs, "Challenge", 250).dimensions[0].score;
    expect(asWhyUs).toBeGreaterThan(asChallenge);
  });

  it("asks for a draft when there is too little text", () => {
    const r = gradeEssayRubric("Too short.", "Community", 650);
    expect(r.total).toBe(0);
    expect(r.priorities[0]).toMatch(/first draft/i);
  });

  it("flags going over the word limit", () => {
    const r = gradeEssayRubric(strong, "Personal Statement", 100);
    const polish = r.dimensions.find((d) => d.name === "Length and polish")!;
    expect(polish.tip).toMatch(/over the 100-word limit/);
  });

  it("tips are questions or observations, never replacement text", () => {
    for (const t of ESSAY_TYPES) {
      for (const text of [strong, weak]) {
        for (const d of gradeEssayRubric(text, t, 650).dimensions) {
          expect(d.tip).not.toMatch(/\b(replace|rewrite|change it to|try writing)\b/i);
        }
      }
    }
  });

  it("guesses the type from the title and prompt", () => {
    expect(inferEssayType("Why Cornell?", "Why are you interested in attending our college?")).toBe("Why Us");
    expect(inferEssayType("Intended major", "Why do you want to study your intended major?")).toBe("Why Major");
    expect(inferEssayType("Community essay", "Describe a community you belong to.")).toBe("Community");
    expect(inferEssayType("Activity", "Briefly elaborate on one of your extracurricular activities.")).toBe("Extracurricular");
    expect(inferEssayType("Common App 2", "The lessons we take from obstacles we encounter can be fundamental to later success.")).toBe("Challenge");
    expect(inferEssayType("Common App 1", "Share an essay on any topic of your choice.")).toBe("Personal Statement");
  });

  it("leaves localFeedback's shape unchanged", () => {
    const f = lf(strong, { wordLimit: 650 });
    expect(Object.keys(f).sort()).toEqual(["comments", "summary"]);
  });
});
