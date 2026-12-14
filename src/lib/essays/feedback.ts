import { z } from "zod";
import { countWords, splitIntoSentences, stripHtmlToText } from "./word-count";

export const FEEDBACK_GROUPS = [
  {
    key: "not_working",
    label: "What's not working",
    description: "Gaps, unclear jumps, or places readers need more specifics.",
    badgeVariant: "bad",
  },
  {
    key: "promising",
    label: "What's promising",
    description: "Moments with real voice or tension worth expanding.",
    badgeVariant: "cal",
  },
  {
    key: "rephrase",
    label: "What to rephrase",
    description: "Clichés, vague claims, or lines you can sharpen in your own words.",
    badgeVariant: "streak",
  },
  {
    key: "works",
    label: "What already works",
    description: "Concrete images, reflection, or structure to keep.",
    badgeVariant: "ok",
  },
] as const;

export type FeedbackGroupKey = (typeof FEEDBACK_GROUPS)[number]["key"];

export const feedbackCommentSchema = z.object({
  group: z.enum(["not_working", "promising", "rephrase", "works"]),
  quote: z.string().max(400),
  diagnosis: z.string().min(4).max(500),
  question: z.string().min(4).max(320),
});

export type EssayFeedbackComment = z.infer<typeof feedbackCommentSchema>;

export const structuredEssayFeedbackSchema = z.object({
  summary: z.string().min(8).max(700),
  comments: z.array(feedbackCommentSchema).min(1).max(12),
});

export type StructuredEssayFeedback = z.infer<
  typeof structuredEssayFeedbackSchema
>;

export const ESSAY_FEEDBACK_SYSTEM_PROMPT = `You are Cal, an honest college admissions writing coach for international high-school students.

Strict integrity rules:
1. NEVER write, rewrite, or supply replacement essay sentences or paragraphs. Only diagnose and ask guiding questions so the student writes in their own voice.
2. Quote ONLY exact substrings copied verbatim from the student's draft (1 sentence max per comment). If referring to the draft overall or something missing, set "quote" to "".
3. Group every comment into one of four exact keys:
   - "not_working": What's not working (missing story arc, weak prompt link, telling instead of showing, length mismatch).
   - "promising": What's promising (ideas worth unpacking deeper).
   - "rephrase": What to rephrase (clichés, generic wording, wordy phrasing — point out why and ask what specific detail could replace it, NEVER rewrite it).
   - "works": What already works (specific scenes, honest reflection, strong transitions).
4. Keep feedback calm, specific, encouraging without hype, and concise (8 to 10 comments total, at least 1 per group when applicable).
5. Return ONLY valid JSON with shape:
{
  "summary": "2 concise sentences on the draft's biggest strength and top next edit.",
  "comments": [
    {
      "group": "not_working" | "promising" | "rephrase" | "works",
      "quote": "verbatim sentence from draft or empty string",
      "diagnosis": "clear observation grounded in that sentence or draft structure",
      "question": "one question prompting the student's own revision"
    }
  ]
}`;

function normalizeForMatch(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function anchorQuote(quote: string, draftPlainText: string): string {
  const cleanQuote = normalizeForMatch(quote);
  if (!cleanQuote) return "";
  const normalizedDraft = normalizeForMatch(draftPlainText);
  if (!normalizedDraft) return "";
  if (normalizedDraft.includes(cleanQuote)) {
    return cleanQuote;
  }
  const lowerDraft = normalizedDraft.toLowerCase();
  const idx = lowerDraft.indexOf(cleanQuote.toLowerCase());
  if (idx >= 0) {
    return normalizedDraft.slice(idx, idx + cleanQuote.length);
  }
  return "";
}

function stripJsonFence(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

export function parseStructuredFeedback(
  raw: unknown,
  draftPlainText: string,
): StructuredEssayFeedback | null {
  let candidate = raw;
  if (typeof raw === "string") {
    try {
      candidate = JSON.parse(stripJsonFence(raw));
    } catch {
      return null;
    }
  }

  const parsed = structuredEssayFeedbackSchema.safeParse(candidate);
  if (!parsed.success) return null;

  return {
    summary: parsed.data.summary.trim(),
    comments: parsed.data.comments.map((c) => ({
      group: c.group,
      quote: anchorQuote(c.quote, draftPlainText),
      diagnosis: c.diagnosis.trim(),
      question: c.question.trim(),
    })),
  };
}

const CLICHE_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /\bever since i was (young|a child|little|a kid)\b/i,
    reason: "Opening with childhood timelines is very common and delays the real moment.",
  },
  {
    pattern: /\bin today'?s (society|world|fast-paced)\b/i,
    reason: "Broad statements about society pull focus away from your personal experience.",
  },
  {
    pattern: /\bchanged my life\b/i,
    reason: "Saying something changed your life tells the reader the conclusion instead of showing the shift.",
  },
  {
    pattern: /\b(passion|passionate) (for|about)\b/i,
    reason: "Naming a passion sounds generic unless paired with what you actually built, questioned, or struggled with.",
  },
  {
    pattern: /\bthink outside the box\b/i,
    reason: "This phrase is a well-worn idiom that hides what you specifically tried.",
  },
  {
    pattern: /\b(hardworking|determined|dedicated) person\b/i,
    reason: "Self-labels feel stronger when replaced by a specific action others observed.",
  },
];

const REFLECTION_RE =
  /\b(realized|learned|understood|noticed|wondered|questioned|changed|shifted|scared|proud|surprised|doubted)\b/i;

const CONCRETE_DETAIL_RE =
  /\b(\d+|am|pm|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december)\b/i;

const STOPWORDS = new Set([
  "about",
  "after",
  "college",
  "describe",
  "essay",
  "experience",
  "from",
  "have",
  "how",
  "into",
  "more",
  "most",
  "prompt",
  "share",
  "story",
  "that",
  "their",
  "them",
  "then",
  "there",
  "these",
  "they",
  "this",
  "time",
  "what",
  "when",
  "where",
  "which",
  "with",
  "would",
  "your",
]);

/**
 * Deterministic sentence-anchored feedback engine used when ANTHROPIC_API_KEY
 * is absent in local dev/CI or as a safe fallback. Never invents essay text.
 */
export function generateLocalEssayFeedback({
  title,
  prompt,
  content,
  wordLimit,
}: {
  title: string;
  prompt: string;
  content: string;
  wordLimit: number | null;
}): StructuredEssayFeedback {
  const plain = stripHtmlToText(content);
  const words = countWords(plain);
  const sentences = splitIntoSentences(plain);
  const comments: EssayFeedbackComment[] = [];

  const firstSentence = sentences[0] ?? "";
  const lastSentence = sentences[sentences.length - 1] ?? "";

  // 1. Check word count vs limit -> not_working or works
  if (wordLimit && words > wordLimit) {
    comments.push({
      group: "not_working",
      quote: lastSentence,
      diagnosis: `At ${words} words, the draft exceeds the ${wordLimit}-word limit by ${words - wordLimit} words.`,
      question:
        "Which setup details in the first half could you trim so the ending has room to breathe within the limit?",
    });
  } else if (wordLimit && words < Math.round(wordLimit * 0.45)) {
    comments.push({
      group: "not_working",
      quote: lastSentence,
      diagnosis: `At ${words} of ${wordLimit} words, key scenes and reflection are still compressed into summary.`,
      question:
        "Where did a quick transition happen in real life that you could slow down into a 3-to-4 sentence scene?",
    });
  }

  // 2. Check reflection presence across draft
  const reflectionSentence = sentences.find((s) => REFLECTION_RE.test(s));
  if (!reflectionSentence) {
    comments.push({
      group: "not_working",
      quote: lastSentence || firstSentence,
      diagnosis:
        "The draft focuses mostly on events without showing what changed in how you think or act.",
      question:
        "What assumption did you hold at the start of this story that no longer holds true by the end?",
    });
  } else {
    comments.push({
      group: "works",
      quote: reflectionSentence,
      diagnosis:
        "This line steps back from the plot and reflects on your own thinking.",
      question:
        "Can you show one small follow-up action in the next paragraph that proves this shift stayed with you?",
    });
  }

  // 3. Check concrete specifics
  const concreteSentence =
    sentences.find((s) => CONCRETE_DETAIL_RE.test(s) || /"[^"]+"/.test(s)) ??
    sentences.find((s) => s.split(/\s+/).length >= 8 && s !== reflectionSentence);

  if (concreteSentence) {
    comments.push({
      group: "works",
      quote: concreteSentence,
      diagnosis:
        "Specific details ground the scene so the reader can picture where you were.",
      question:
        "Is there one sensory or technical detail right before this line that makes the moment even clearer?",
    });
  } else if (firstSentence) {
    comments.push({
      group: "not_working",
      quote: firstSentence,
      diagnosis:
        "The opening stays abstract instead of anchoring the reader in a concrete time or place.",
      question:
        "What exact room, object, or conversation was happening in the first ten seconds of this memory?",
    });
  }

  // 4. Promising moment (middle sentence or opening tension)
  const middleIdx = Math.min(
    sentences.length - 1,
    Math.max(1, Math.floor(sentences.length / 2)),
  );
  const promisingCandidate =
    sentences.find(
      (s) =>
        s !== concreteSentence &&
        s !== reflectionSentence &&
        (/\b(but|until|however|yet|instead|because)\b/i.test(s) ||
          s.split(/\s+/).length >= 10),
    ) ?? sentences[middleIdx];

  if (promisingCandidate) {
    comments.push({
      group: "promising",
      quote: promisingCandidate,
      diagnosis:
        "There is real tension or forward movement here that readers will want to understand better.",
      question:
        "What was at stake for you personally in this moment, beyond the immediate task?",
    });
  }

  // 5. Rephrase checks: clichés + prompt focus check
  let addedRephrase = false;
  for (const sentence of sentences) {
    for (const rule of CLICHE_PATTERNS) {
      if (rule.pattern.test(sentence)) {
        comments.push({
          group: "rephrase",
          quote: sentence,
          diagnosis: rule.reason,
          question:
            "If you crossed out the stock phrase here, what concrete memory or habit actually proves the point?",
        });
        addedRephrase = true;
        break;
      }
    }
    if (addedRephrase) break;
  }

  if (!addedRephrase) {
    const vagueSentence =
      sentences.find((s) =>
        /\b(things|stuff|very|really|everything|always|never|many people)\b/i.test(s),
      ) ?? sentences[sentences.length - 1];

    if (vagueSentence) {
      comments.push({
        group: "rephrase",
        quote: vagueSentence,
        diagnosis:
          "General qualifiers here soften the picture instead of naming the exact action or person.",
        question:
          "Which broad word in this sentence can you replace with a concrete example, number, or observation?",
      });
    }
  }

  // 6. Prompt connection check
  const promptKeywords = prompt
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((w) => w.length >= 5 && !STOPWORDS.has(w));
  const lowerPlain = plain.toLowerCase();
  const promptHits = promptKeywords.filter((kw) => lowerPlain.includes(kw));

  if (promptKeywords.length >= 3 && promptHits.length === 0) {
    comments.push({
      group: "not_working",
      quote: lastSentence || firstSentence,
      diagnosis: `The connection back to "${title}" is implicit right now.`,
      question:
        "Where in your closing paragraph can you connect this story directly back to what the prompt asks?",
    });
  }

  // Guarantee all 4 groups represented nicely on real drafts
  const seenGroups = new Set(comments.map((c) => c.group));
  if (!seenGroups.has("not_working") && sentences.length > 0) {
    comments.push({
      group: "not_working",
      quote: firstSentence,
      diagnosis:
        "Check whether every sentence in the opening directly sets up your main turning point.",
      question:
        "If an admissions officer read only the first three lines, what central question would they expect the essay to answer?",
    });
  }

  if (!seenGroups.has("works") && firstSentence) {
    comments.push({
      group: "works",
      quote: firstSentence,
      diagnosis: "Your draft has a clear voice and personal focus rather than sounding rehearsed.",
      question: "Which sentence sounds most like how you would actually tell a friend this story?",
    });
  }

  const limitNote = wordLimit ? ` (${words}/${wordLimit} words)` : ` (${words} words)`;
  const summary = `Reviewed "${title}"${limitNote}: your draft has a clear personal thread, and its strongest revision gain will come from slowing down the key turning moment and tying every takeaway to specific details.`;

  const validated = parseStructuredFeedback({ summary, comments }, plain);
  return (
    validated ?? {
      summary,
      comments: comments.slice(0, 8).map((c) => ({
        ...c,
        quote: anchorQuote(c.quote, plain),
      })),
    }
  );
}
