import type { ArgumentCard, ParagraphStructure, StanceCard } from "@/lib/ielts/types";

const SYSTEM_BASE = `You are an IELTS Writing Task 2 expression scaffold generator. Return only compact JSON. Do not wrap the JSON in explanations. Help the learner build one body paragraph step by step. Keep options short, concrete, and suitable for IELTS writing.`;

export function analyzePrompt(topic: string) {
  return {
    system: SYSTEM_BASE,
    user: `Analyze this IELTS Writing Task 2 question and generate 3 stance cards. Return JSON only with keys analysis and stances. Each stance must include id, titleZh, summaryEn, explanationZh, recommended, riskZh. Question: ${topic}`,
  };
}

export function argumentsPrompt(topic: string, stance: StanceCard) {
  return {
    system: SYSTEM_BASE,
    user: `Question: ${topic}\nSelected stance: ${JSON.stringify(stance)}\nGenerate 4 argument cards. Return JSON with key arguments. Each argument needs id, titleZh, claimEn, whyItWorksZh, difficulty, suitableParagraph.`,
  };
}

export function contentPrompt(topic: string, stance: StanceCard, argument: ArgumentCard) {
  return {
    system: SYSTEM_BASE,
    user: `Question: ${topic}\nSelected stance: ${JSON.stringify(stance)}\nSelected argument: ${JSON.stringify(argument)}\nGenerate content expansion groups for reason, mechanism, result, example, and conclusion. Return JSON with key groups. Each item needs id, function, titleZh, meaningZh, and expressions with simple, natural, academic.`,
  };
}

export function phrasesPrompt(topic: string, argument: ArgumentCard, slotLabelZh: string) {
  return {
    system: SYSTEM_BASE,
    user: `Question: ${topic}\nArgument: ${JSON.stringify(argument)}\nCurrent slot: ${slotLabelZh}\nGenerate 8 phrase suggestions for this slot. Return JSON with key phrases. Each phrase needs id, phrase, meaningZh, usageZh, example.`,
  };
}

export function polishPrompt(paragraph: string, target: string) {
  return {
    system: SYSTEM_BASE,
    user: `Polish this IELTS body paragraph. Keep the user's meaning and logic. Target style: ${target}. Return JSON with polishedParagraph and changes. Paragraph: ${paragraph}`,
  };
}

export function reviewPrompt(topic: string, paragraph: string, structure: ParagraphStructure) {
  return {
    system: SYSTEM_BASE,
    user: `Question: ${topic}\nStructure: ${JSON.stringify(structure)}\nParagraph: ${paragraph}\nReview this paragraph for learning. Return JSON with structureZh, sentenceFunctions, keyPhrases, and nextPracticeZh.`,
  };
}
