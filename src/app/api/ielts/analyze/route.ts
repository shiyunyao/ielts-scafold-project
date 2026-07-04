import type { AnalyzeResponse } from "@/lib/ielts/types";
import { readJsonObject, requireString, withRouteErrors, jsonOk } from "@/lib/api/route-utils";
import { callJsonLLM } from "@/lib/llm/client";
import { analyzePrompt } from "@/lib/llm/prompts";

export async function POST(request: Request) {
  return withRouteErrors(async () => {
    const body = await readJsonObject(request);
    const topic = requireString(body, "topic");
    const prompt = analyzePrompt(topic);
    const data = await callJsonLLM<AnalyzeResponse>(prompt);
    return jsonOk(data);
  });
}
