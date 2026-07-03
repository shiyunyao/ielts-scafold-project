import type { ArgumentCard, PhrasesResponse } from "@/lib/ielts/types";
import { AppError } from "@/lib/llm/errors";
import { readJsonObject, requireString, withRouteErrors, jsonOk } from "@/lib/api/route-utils";
import { callJsonLLM } from "@/lib/llm/client";
import { phrasesPrompt } from "@/lib/llm/prompts";

export async function POST(request: Request) {
  return withRouteErrors(async () => {
    const body = await readJsonObject(request);
    const topic = requireString(body, "topic");
    const slotLabelZh = requireString(body, "slotLabelZh");
    const argument = body.argument as ArgumentCard | undefined;
    if (!argument?.id) throw new AppError("REQUEST_INVALID", "argument is required.", 400);
    const data = await callJsonLLM<PhrasesResponse>(phrasesPrompt(topic, argument, slotLabelZh));
    return jsonOk(data);
  });
}
