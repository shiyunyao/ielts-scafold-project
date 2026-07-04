import type { ArgumentCard, ContentResponse, StanceCard } from "@/lib/ielts/types";
import { AppError } from "@/lib/llm/errors";
import { readJsonObject, requireString, withRouteErrors, jsonOk } from "@/lib/api/route-utils";
import { callJsonLLM } from "@/lib/llm/client";
import { contentPrompt } from "@/lib/llm/prompts";

export async function POST(request: Request) {
  return withRouteErrors(async () => {
    const body = await readJsonObject(request);
    const topic = requireString(body, "topic");
    const stance = body.stance as StanceCard | undefined;
    const argument = body.argument as ArgumentCard | undefined;
    if (!stance?.id) throw new AppError("REQUEST_INVALID", "stance is required.", 400);
    if (!argument?.id) throw new AppError("REQUEST_INVALID", "argument is required.", 400);
    const data = await callJsonLLM<ContentResponse>(contentPrompt(topic, stance, argument));
    return jsonOk(data);
  });
}
