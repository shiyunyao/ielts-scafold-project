import type { PolishResult } from "@/lib/ielts/types";
import { readJsonObject, requireString, withRouteErrors, jsonOk } from "@/lib/api/route-utils";
import { callJsonLLM } from "@/lib/llm/client";
import { polishPrompt } from "@/lib/llm/prompts";

export async function POST(request: Request) {
  return withRouteErrors(async () => {
    const body = await readJsonObject(request);
    const paragraph = requireString(body, "paragraph");
    const target = typeof body.target === "string" && body.target.trim() ? body.target.trim() : "more natural";
    const data = await callJsonLLM<PolishResult>(polishPrompt(paragraph, target));
    return jsonOk(data);
  });
}
