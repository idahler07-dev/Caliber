import Anthropic from "@anthropic-ai/sdk";
import { estimateCostMicroUsd, routeAiModel } from "@/lib/ai/cost-guard";
import {
  ESSAY_FEEDBACK_SYSTEM_PROMPT,
  generateLocalEssayFeedback,
  parseStructuredFeedback,
  type StructuredEssayFeedback,
} from "@/lib/essays/feedback";

function getAnthropicClient(): Anthropic | null {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) return null;
  return new Anthropic({ apiKey });
}

export type EssayFeedbackModelResult = {
  model: string;
  feedback: StructuredEssayFeedback;
  inputTokens: number;
  outputTokens: number;
  costMicroUsd: number;
  usedLiveApi: boolean;
};

export async function runEssayFeedbackModel({
  title,
  prompt,
  contentHtml,
  contentPlainText,
  wordCount,
  wordLimit,
}: {
  title: string;
  prompt: string;
  contentHtml: string;
  contentPlainText: string;
  wordCount: number;
  wordLimit: number | null;
}): Promise<EssayFeedbackModelResult> {
  const route = routeAiModel("essay_feedback", {
    sonnet: process.env.ANTHROPIC_SONNET_MODEL,
  });
  const client = getAnthropicClient();

  if (!client) {
    const feedback = generateLocalEssayFeedback({
      title,
      prompt,
      content: contentHtml,
      wordLimit,
    });
    const approxIn = Math.max(120, Math.round(contentPlainText.length / 4) + 180);
    const approxOut = 280;
    return {
      model: "local-rubric",
      feedback,
      inputTokens: approxIn,
      outputTokens: approxOut,
      costMicroUsd: 0,
      usedLiveApi: false,
    };
  }

  const limitText = wordLimit ? `${wordLimit} words` : "no fixed limit";
  const userMessage = [
    `Essay title: ${title}`,
    `Prompt: ${prompt}`,
    `Word count: ${wordCount} (${limitText})`,
    "",
    "Student draft:",
    contentPlainText,
  ].join("\n");

  const response = await client.messages.create({
    model: route.model,
    max_tokens: 1400,
    system: [
      {
        type: "text",
        text: ESSAY_FEEDBACK_SYSTEM_PROMPT,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [{ role: "user", content: userMessage }],
  });

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n");

  const usageObj = response.usage as {
    input_tokens?: number;
    output_tokens?: number;
    cache_read_input_tokens?: number | null;
    cache_creation_input_tokens?: number | null;
  };

  const inputTokens = usageObj.input_tokens ?? 0;
  const outputTokens = usageObj.output_tokens ?? 0;
  const cacheReadTokens = usageObj.cache_read_input_tokens ?? 0;
  const cacheCreationTokens = usageObj.cache_creation_input_tokens ?? 0;

  const costMicroUsd = estimateCostMicroUsd(route.tier, {
    inputTokens,
    outputTokens,
    cacheReadTokens,
    cacheCreationTokens,
  });

  const parsed = parseStructuredFeedback(text, contentPlainText);
  if (parsed) {
    return {
      model: response.model || route.model,
      feedback: parsed,
      inputTokens: inputTokens + cacheReadTokens + cacheCreationTokens,
      outputTokens,
      costMicroUsd,
      usedLiveApi: true,
    };
  }

  const fallback = generateLocalEssayFeedback({
    title,
    prompt,
    content: contentHtml,
    wordLimit,
  });
  return {
    model: `${response.model || route.model}:fallback`,
    feedback: fallback,
    inputTokens: inputTokens + cacheReadTokens + cacheCreationTokens,
    outputTokens,
    costMicroUsd,
    usedLiveApi: true,
  };
}
