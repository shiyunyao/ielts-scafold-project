import { afterEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/llm/errors";
import { extractJsonObject, getLLMConfig } from "@/lib/llm/client";

describe("LLM client helpers", () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it("extracts JSON from a fenced response", () => {
    expect(extractJsonObject("```json\n{\"ok\":true}\n```")).toEqual({ ok: true });
  });

  it("throws a config error when base url is missing", () => {
    process.env = { ...originalEnv, LLM_BASE_URL: "", LLM_API_KEY: "key", LLM_MODEL: "deepseek-flash-v4" };
    expect(() => getLLMConfig()).toThrow(AppError);
    try {
      getLLMConfig();
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect((error as AppError).code).toBe("LLM_CONFIG_MISSING");
    }
  });

  it("trims multiple trailing slashes from the LLM base url", () => {
    process.env = {
      ...originalEnv,
      LLM_BASE_URL: "https://provider.example///",
      LLM_API_KEY: "key",
      LLM_MODEL: "deepseek-flash-v4",
    };

    expect(getLLMConfig().baseUrl).toBe("https://provider.example");
  });
});
