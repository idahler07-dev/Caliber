import { CAL_MAX_OUTPUT_TOKENS, type CalChatMessage } from "@/lib/cal-rules";

export type CalCompletion = {
  text: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
};

export function calConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

/**
 * Calls the Anthropic Messages API directly (no SDK dependency).
 * Returns null when no key is configured or the call fails, so callers can fall back.
 * The system prompt is marked cacheable.
 */
export async function complete(opts: {
  model: string;
  system: string;
  messages: CalChatMessage[];
  maxTokens?: number;
  signal?: AbortSignal;
}): Promise<CalCompletion | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: opts.model,
        max_tokens: opts.maxTokens ?? CAL_MAX_OUTPUT_TOKENS,
        system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }],
        messages: opts.messages,
      }),
      signal: opts.signal ?? AbortSignal.timeout(30_000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      content?: { type: string; text?: string }[];
      usage?: { input_tokens?: number; output_tokens?: number };
    };
    const text = (data.content ?? []).filter((c) => c.type === "text").map((c) => c.text ?? "").join("");
    if (!text) return null;
    return {
      text,
      model: opts.model,
      inputTokens: data.usage?.input_tokens ?? 0,
      outputTokens: data.usage?.output_tokens ?? 0,
    };
  } catch {
    return null;
  }
}
