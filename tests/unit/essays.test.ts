import { describe, expect, it } from "vitest";
import {
  assembleStoryOutline,
  BUILD_TRACKS,
} from "../../src/lib/essays/build-tracks";
import {
  FEEDBACK_GROUPS,
  generateLocalEssayFeedback,
  parseStructuredFeedback,
} from "../../src/lib/essays/feedback";
import {
  classifyEssayTheme,
  groupSimilarEssays,
} from "../../src/lib/essays/prompts";
import {
  countWords,
  evaluateWordLimit,
  splitIntoSentences,
  stripHtmlToText,
} from "../../src/lib/essays/word-count";

describe("word-count helpers", () => {
  it("strips Tiptap HTML cleanly and counts words without counting empty markup", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("<p></p><p><br /></p>")).toBe(0);
    expect(
      countWords(
        "<p>At <strong>6:15 AM</strong>, our first-generation club &amp; robotics team arrived.</p>",
      ),
    ).toBe(9);
    expect(
      stripHtmlToText("<p>First line</p><p>Second line&nbsp;here</p>"),
    ).toBe("First line\nSecond line here");
  });

  it("evaluates empty, under, on_target, near_limit, over, and unlimited word counts", () => {
    expect(evaluateWordLimit(0, 650).status).toBe("empty");
    expect(evaluateWordLimit(200, 650).status).toBe("under");
    expect(evaluateWordLimit(480, 650).status).toBe("on_target");
    expect(evaluateWordLimit(610, 650).status).toBe("near_limit");
    const over = evaluateWordLimit(662, 650);
    expect(over.status).toBe("over");
    expect(over.remaining).toBe(-12);
    expect(over.label).toContain("12 over");
    expect(evaluateWordLimit(150, null).remaining).toBeNull();
  });

  it("splits paragraphs into clean trimmed sentences", () => {
    const sentences = splitIntoSentences(
      "The lab heater broke on Tuesday. Nobody had spare copper wire!\nSo we walked to the hardware stall.",
    );
    expect(sentences).toHaveLength(3);
  });
});

describe("prompts & similarity grouping", () => {
  it("groups 3 college community prompts into one shared story group", () => {
    const groups = groupSimilarEssays([
      {
        id: "e1",
        title: "MIT · Community",
        prompt: "Tell us about the community or neighborhood you grew up in.",
        collegeId: "c1",
        collegeName: "MIT",
        wordLimit: 250,
      },
      {
        id: "e2",
        title: "Stanford · Perspective",
        prompt:
          "How has your community shaped the perspective you bring to campus?",
        collegeId: "c2",
        collegeName: "Stanford",
        wordLimit: 250,
      },
      {
        id: "e3",
        title: "Duke · Community belonging",
        prompt: "Describe a community where you belong and contribute.",
        collegeId: "c3",
        collegeName: "Duke",
        wordLimit: 250,
      },
      {
        id: "e4",
        title: "MIT · Why MIT",
        prompt: "Why are you interested in attending MIT this fall?",
        collegeId: "c1",
        collegeName: "MIT",
        wordLimit: 250,
      },
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0].theme).toBe("community");
    expect(groups[0].collegeCount).toBe(3);
    expect(groups[0].summary).toBe("Your community essay fits 3 colleges");
  });

  it("never marks school-specific 'why us' prompts as cross-college reusable", () => {
    expect(
      classifyEssayTheme(
        "Cornell · Why Engineering",
        "Why are you interested in attending Cornell Engineering?",
      ),
    ).toBe("why_us");

    const groups = groupSimilarEssays([
      {
        id: "w1",
        title: "Cornell · Why this college",
        prompt: "Why are you interested in attending Cornell?",
        collegeId: "c1",
        collegeName: "Cornell",
      },
      {
        id: "w2",
        title: "Penn · Why this college",
        prompt: "Why are you interested in attending Penn?",
        collegeId: "c2",
        collegeName: "Penn",
      },
    ]);
    expect(groups).toHaveLength(0);
  });
});

describe("build tracks", () => {
  it("ships 3 Plan v2 tracks with 5 prompts each and assembles only the student's words", () => {
    expect(BUILD_TRACKS.map((t) => t.title)).toEqual([
      "Roots and identity",
      "Turning points",
      "Drive and vision",
    ]);
    for (const track of BUILD_TRACKS) {
      expect(track.questions).toHaveLength(5);
    }

    const outline = assembleStoryOutline({
      trackId: "turning-points",
      answers: {
        before: "I assumed the debate draw sheet would balance itself.",
        moment: "Four teams showed up at 8 AM with identical room numbers.",
        action: "I redrew brackets by hand on a whiteboard.",
        lesson: "I realized clear logistics matter more than loud speeches.",
        evidence: "Next term I built an automated checklist for our club.",
      },
      targetPlatform: "UC",
    });

    expect(outline.platform).toBe("UC");
    expect(outline.wordLimit).toBe(350);
    expect(outline.beats).toHaveLength(4);
    expect(outline.htmlContent).toContain(
      "Four teams showed up at 8 AM with identical room numbers.",
    );
    expect(outline.htmlContent).toContain(
      "I realized clear logistics matter more than loud speeches.",
    );
  });
});

describe("essay feedback integrity & 4-group parser", () => {
  it("keeps exact 4 Plan v2 feedback groups", () => {
    expect(FEEDBACK_GROUPS.map((g) => g.label)).toEqual([
      "What's not working",
      "What's promising",
      "What to rephrase",
      "What already works",
    ]);
  });

  it("validates quotes against draft text and clears unanchored quotes", () => {
    const draft =
      "Every Saturday morning I fixed cracked bicycle chains behind my uncle's tea stall. Later I realized small mechanical patience carried over into debugging circuit boards.";
    const parsed = parseStructuredFeedback(
      JSON.stringify({
        summary: "Clear mechanical opening with strong bridge into engineering curiosity.",
        comments: [
          {
            group: "works",
            quote:
              "Every Saturday morning I fixed cracked bicycle chains behind my uncle's tea stall.",
            diagnosis: "Specific opening detail puts the reader straight in the scene.",
            question: "What sound or smell from that morning captures the focus best?",
          },
          {
            group: "rephrase",
            quote: "This sentence was hallucinated and is not in the essay.",
            diagnosis: "Check clarity.",
            question: "What detail can you add?",
          },
        ],
      }),
      draft,
    );

    expect(parsed).not.toBeNull();
    expect(parsed?.comments[0].quote).toContain("bicycle chains");
    expect(parsed?.comments[1].quote).toBe("");
  });

  it("generates grounded local 4-group feedback anchored to actual sentences", () => {
    const draft = `<p>Ever since I was young, I have had a passion for physics and robotics. Last Tuesday at 7 AM, our school generator failed ten minutes before our regional qualifier. Instead of canceling the test run, my two teammates and I wired a backup battery pack from spare solar cells. I realized calm improvisation matters far more than memorized formulas when things go wrong.</p>`;
    const feedback = generateLocalEssayFeedback({
      title: "MIT · Challenge",
      prompt: "Tell us about a challenge or failure and what you learned.",
      content: draft,
      wordLimit: 250,
    });

    const groups = new Set(feedback.comments.map((c) => c.group));
    expect(groups.has("rephrase")).toBe(true);
    expect(groups.has("works")).toBe(true);
    expect(groups.has("promising")).toBe(true);
    expect(groups.has("not_working")).toBe(true);
  });
});
