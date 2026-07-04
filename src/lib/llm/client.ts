import { AppError } from "./errors";

export interface LLMConfig {
  provider: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  timeoutMs: number;
  maxTokens: number;
}

export interface LLMJsonRequest {
  system: string;
  user: string;
  temperature?: number;
}

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string } }>;
}

export function getLLMConfig(): LLMConfig {
  const provider = process.env.LLM_PROVIDER || "deepseek";
  const baseUrl = process.env.LLM_BASE_URL || "";
  const apiKey = process.env.LLM_API_KEY || "";
  const model = process.env.LLM_MODEL || "deepseek-flash-v4";
  const timeoutMs = Number(process.env.LLM_TIMEOUT_MS || 60000);
  const maxTokens = Number(process.env.LLM_MAX_TOKENS || 2048);

  if (!baseUrl || !apiKey || !model) {
    throw new AppError(
      "LLM_CONFIG_MISSING",
      "LLM_BASE_URL, LLM_API_KEY, and LLM_MODEL must be configured in .env.local.",
      500
    );
  }

  return {
    provider,
    baseUrl: baseUrl.replace(/\/+$/, ""),
    apiKey,
    model,
    timeoutMs: Number.isFinite(timeoutMs) ? timeoutMs : 60000,
    maxTokens: Number.isFinite(maxTokens) ? maxTokens : 2048,
  };
}

export function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const jsonText = fenced ? fenced[1].trim() : trimmed;

  try {
    return JSON.parse(jsonText);
  } catch {
    const firstBrace = jsonText.indexOf("{");
    const lastBrace = jsonText.lastIndexOf("}");
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        return JSON.parse(jsonText.slice(firstBrace, lastBrace + 1));
      } catch (error) {
        throw new AppError("LLM_JSON_PARSE_ERROR", "The model response was not valid JSON.", 502, {
          responsePreview: text.slice(0, 1200),
          parseError: error instanceof Error ? error.message : String(error),
        });
      }
    }
    throw new AppError("LLM_JSON_PARSE_ERROR", "The model response was not valid JSON.", 502, {
      responsePreview: text.slice(0, 1200),
    });
  }
}

export async function callJsonLLM<T>(request: LLMJsonRequest): Promise<T> {
  const config = getLLMConfig();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.timeoutMs);

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: "system", content: request.system },
          { role: "user", content: request.user },
        ],
        temperature: request.temperature ?? 0.3,
        max_tokens: config.maxTokens,
      }),
      signal: controller.signal,
    });

    if (response.status === 401 || response.status === 403) {
      throw new AppError("LLM_AUTH_ERROR", "The LLM provider rejected the API key or permissions.", 502);
    }

    if (!response.ok) {
      const body = await response.text();
      throw new AppError("LLM_PROVIDER_ERROR", `The LLM provider returned HTTP ${response.status}.`, 502, {
        providerBody: body.slice(0, 1200),
      });
    }

    const body = (await response.json()) as ChatCompletionResponse;
    const content = body.choices?.[0]?.message?.content;
    if (!content) {
      throw new AppError("LLM_PROVIDER_ERROR", "The LLM provider returned an empty message.", 502, body);
    }

    return extractJsonObject(content) as T;
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new AppError("LLM_TIMEOUT", "The LLM request timed out.", 504);
    }
    throw new AppError("LLM_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown LLM error", 502);
  } finally {
    clearTimeout(timeout);
  }
}
