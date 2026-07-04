import type { ParagraphStructure, ReviewResult } from "@/lib/ielts/types";
import { AppError } from "@/lib/llm/errors";
import { readJsonObject, requireString, withRouteErrors, jsonOk } from "@/lib/api/route-utils";
import { callJsonLLM } from "@/lib/llm/client";
import { reviewPrompt } from "@/lib/llm/prompts";

export async function POST(request: Request) {
  return withRouteErrors(async () => {
    const body = await readJsonObject(request);
    const topic = requireString(body, "topic");
    const paragraph = requireString(body, "paragraph");
    const structure = body.structure as ParagraphStructure | undefined;
    if (!structure?.id) throw new AppError("REQUEST_INVALID", "structure is required.", 400);
    const data = await callJsonLLM<ReviewResult>(reviewPrompt(topic, paragraph, structure));
    return jsonOk(data);
  });
}
