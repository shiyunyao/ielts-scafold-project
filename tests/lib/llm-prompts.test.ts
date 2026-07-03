import { describe, expect, it } from "vitest";
import { analyzePrompt } from "@/lib/llm/prompts";

describe("LLM prompt builders", () => {
  it("requires analyze stance cards to include all StanceCard fields", () => {
    const prompt = analyzePrompt("Some people think cities should ban cars. Discuss both views.");

    for (const field of ["id", "titleZh", "summaryEn", "explanationZh", "recommended", "riskZh"]) {
      expect(prompt.user).toContain(field);
    }
  });
});
