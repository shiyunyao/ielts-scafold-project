"use client";

import { useMemo, useRef, useState } from "react";
import { ArgumentCards } from "@/components/ArgumentCards";
import { ContentExpansionPanel } from "@/components/ContentExpansionPanel";
import { ParagraphPreview } from "@/components/ParagraphPreview";
import { PolishAndReviewPanel } from "@/components/PolishAndReviewPanel";
import { PracticeToolbar } from "@/components/PracticeToolbar";
import { SentenceBuilder } from "@/components/SentenceBuilder";
import { StanceCards } from "@/components/StanceCards";
import { StructureSelector } from "@/components/StructureSelector";
import { TopicInputPanel } from "@/components/TopicInputPanel";
import { usePracticePersistence } from "@/hooks/usePracticePersistence";
import { buildParagraph, createSlotsFromStructure } from "@/lib/ielts/paragraph";
import { createInitialPracticeState } from "@/lib/ielts/structures";
import type {
  AnalyzeResponse,
  ArgumentCard,
  ArgumentsResponse,
  ContentExpansionItem,
  ContentResponse,
  ExpressionLevel,
  ParagraphStructure,
  PhrasesResponse,
  PolishResult,
  ReviewResult,
  SentenceSlot,
  StanceCard,
} from "@/lib/ielts/types";

interface ApiSuccess<T> { ok: true; data: T }
interface ApiFailure { ok: false; error: { code: string; message: string } }
type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

async function postApi<T>(path: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Unable to reach the practice service. Please try again.");
  }

  const rawBody = await response.text();
  if (!rawBody.trim()) {
    throw new Error(response.ok ? "The practice service returned an empty response. Please try again." : "The practice service is temporarily unavailable. Please try again.");
  }

  let payload: ApiResponse<T>;
  try {
    payload = JSON.parse(rawBody) as ApiResponse<T>;
  } catch {
    throw new Error(response.ok ? "The practice service returned an unexpected response. Please try again." : "The practice service is temporarily unavailable. Please try again.");
  }

  if (!payload.ok) throw new Error(payload.error?.message ?? "The practice service could not complete the request. Please try again.");
  return payload.data;
}

export default function Home() {
  const { state, setState, clearPractice, saveStatus } = usePracticePersistence(createInitialPracticeState());
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const activeRequestCount = useRef(0);
  const analyzeRequestSequence = useRef(0);
  const argumentsRequestSequence = useRef(0);
  const contentRequestSequence = useRef(0);
  const phraseRequestSequence = useRef(0);
  const polishRequestSequence = useRef(0);
  const reviewRequestSequence = useRef(0);

  const paragraph = useMemo(() => buildParagraph(state.sentenceSlots), [state.sentenceSlots]);

  async function run<T>(label: string, action: () => Promise<T>): Promise<T | null> {
    activeRequestCount.current += 1;
    setLoading(label);
    setError(null);
    try {
      return await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : "操作失败，请重试。");
      return null;
    } finally {
      activeRequestCount.current -= 1;
      if (activeRequestCount.current === 0) setLoading(null);
    }
  }

  function handleTopicChange(topic: string) {
    setState((prev) => ({
      ...prev,
      topic,
      analysis: null,
      stances: [],
      selectedStance: null,
      arguments: [],
      selectedArgument: null,
      contentGroups: [],
      selectedContentItems: [],
      phrases: [],
      selectedStructure: null,
      sentenceSlots: [],
      paragraphDraft: "",
      polishResult: null,
      reviewResult: null,
    }));
  }

  async function generateStances() {
    const requestedTopic = state.topic;
    setState((prev) => ({
      ...prev,
      analysis: null,
      stances: [],
      selectedStance: null,
      arguments: [],
      selectedArgument: null,
      contentGroups: [],
      selectedContentItems: [],
      phrases: [],
      selectedStructure: null,
      sentenceSlots: [],
      paragraphDraft: "",
      polishResult: null,
      reviewResult: null,
    }));
    const requestId = analyzeRequestSequence.current + 1;
    analyzeRequestSequence.current = requestId;
    const data = await run("analyze", () => postApi<AnalyzeResponse>("/api/ielts/analyze", { topic: requestedTopic }));
    if (!data || analyzeRequestSequence.current !== requestId) return;
    setState((prev) => (prev.topic === requestedTopic ? { ...prev, analysis: data.analysis, stances: data.stances } : prev));
  }

  async function selectStance(stance: StanceCard) {
    const requestedTopic = state.topic;
    const requestedStanceId = stance.id;
    setState((prev) => ({
      ...prev,
      selectedStance: stance,
      arguments: [],
      selectedArgument: null,
      contentGroups: [],
      selectedContentItems: [],
      phrases: [],
      selectedStructure: null,
      sentenceSlots: [],
      paragraphDraft: "",
      polishResult: null,
      reviewResult: null,
    }));
    const requestId = argumentsRequestSequence.current + 1;
    argumentsRequestSequence.current = requestId;
    const data = await run("arguments", () => postApi<ArgumentsResponse>("/api/ielts/arguments", { topic: requestedTopic, stance }));
    if (!data || argumentsRequestSequence.current !== requestId) return;
    setState((prev) => (
      prev.topic === requestedTopic && prev.selectedStance?.id === requestedStanceId
        ? { ...prev, arguments: data.arguments }
        : prev
    ));
  }

  async function selectArgument(argument: ArgumentCard) {
    if (!state.selectedStance) return;
    const requestedTopic = state.topic;
    const requestedStance = state.selectedStance;
    const requestedStanceId = requestedStance.id;
    const requestedArgumentId = argument.id;
    setState((prev) => ({
      ...prev,
      selectedArgument: argument,
      contentGroups: [],
      selectedContentItems: [],
      phrases: [],
      selectedStructure: null,
      sentenceSlots: [],
      paragraphDraft: "",
      polishResult: null,
      reviewResult: null,
    }));
    const requestId = contentRequestSequence.current + 1;
    contentRequestSequence.current = requestId;
    const data = await run("content", () => postApi<ContentResponse>("/api/ielts/content", { topic: requestedTopic, stance: requestedStance, argument }));
    if (!data || contentRequestSequence.current !== requestId) return;
    setState((prev) => (
      prev.topic === requestedTopic &&
      prev.selectedStance?.id === requestedStanceId &&
      prev.selectedArgument?.id === requestedArgumentId
        ? { ...prev, contentGroups: data.groups }
        : prev
    ));
  }

  function pickExpression(item: ContentExpansionItem, level: ExpressionLevel) {
    const expression = item.expressions[level as "simple" | "natural" | "academic"];
    setState((prev) => {
      const nextSlots = prev.sentenceSlots.length ? [...prev.sentenceSlots] : prev.selectedStructure ? createSlotsFromStructure(prev.selectedStructure) : [];
      const firstEmpty = nextSlots.findIndex((slot) => !slot.value.trim());
      if (firstEmpty >= 0) nextSlots[firstEmpty] = { ...nextSlots[firstEmpty], value: expression, sourceItemId: item.id };
      return {
        ...prev,
        selectedContentItems: prev.selectedContentItems.some((existing) => existing.id === item.id)
          ? prev.selectedContentItems
          : [...prev.selectedContentItems, item],
        sentenceSlots: nextSlots,
        paragraphDraft: buildParagraph(nextSlots),
        polishResult: null,
        reviewResult: null,
      };
    });
  }

  function selectStructure(structure: ParagraphStructure) {
    setState((prev) => ({
      ...prev,
      selectedStructure: structure,
      sentenceSlots: createSlotsFromStructure(structure),
      paragraphDraft: "",
      polishResult: null,
      reviewResult: null,
    }));
  }

  function updateSlot(slotId: string, value: string) {
    setState((prev) => {
      const nextSlots = prev.sentenceSlots.map((slot) => (slot.id === slotId ? { ...slot, value } : slot));
      return {
        ...prev,
        sentenceSlots: nextSlots,
        paragraphDraft: buildParagraph(nextSlots),
        polishResult: null,
        reviewResult: null,
      };
    });
  }

  async function generatePhrases(slot: SentenceSlot) {
    if (!state.selectedArgument) return;
    const requestedTopic = state.topic;
    const requestedStanceId = state.selectedStance?.id;
    const requestedArgument = state.selectedArgument;
    const requestedArgumentId = requestedArgument.id;
    const requestedStructureId = state.selectedStructure?.id;
    const requestedSlotId = slot.id;
    const requestedSlotLabelZh = slot.labelZh;
    const requestedSlotValue = slot.value;
    const requestedParagraph = paragraph;
    const requestId = phraseRequestSequence.current + 1;
    phraseRequestSequence.current = requestId;
    const data = await run("phrases", () => postApi<PhrasesResponse>("/api/ielts/phrases", { topic: requestedTopic, argument: requestedArgument, slotLabelZh: requestedSlotLabelZh }));
    if (!data || phraseRequestSequence.current !== requestId) return;
    setState((prev) => {
      const currentSlot = prev.sentenceSlots.find((existing) => existing.id === requestedSlotId);
      return prev.topic === requestedTopic &&
        prev.selectedStance?.id === requestedStanceId &&
        prev.selectedArgument?.id === requestedArgumentId &&
        prev.selectedStructure?.id === requestedStructureId &&
        currentSlot?.labelZh === requestedSlotLabelZh &&
        currentSlot.value === requestedSlotValue &&
        buildParagraph(prev.sentenceSlots) === requestedParagraph
        ? { ...prev, phrases: data.phrases }
        : prev;
    });
  }

  async function polish() {
    const requestedTopic = state.topic;
    const requestedStanceId = state.selectedStance?.id;
    const requestedArgumentId = state.selectedArgument?.id;
    const requestedStructureId = state.selectedStructure?.id;
    const requestedParagraph = paragraph;
    const requestId = polishRequestSequence.current + 1;
    polishRequestSequence.current = requestId;
    const data = await run("polish", () => postApi<PolishResult>("/api/ielts/polish", { paragraph: requestedParagraph, target: "more natural and academic" }));
    if (!data || polishRequestSequence.current !== requestId) return;
    setState((prev) => (
      prev.topic === requestedTopic &&
      prev.selectedStance?.id === requestedStanceId &&
      prev.selectedArgument?.id === requestedArgumentId &&
      prev.selectedStructure?.id === requestedStructureId &&
      buildParagraph(prev.sentenceSlots) === requestedParagraph
        ? { ...prev, polishResult: data }
        : prev
    ));
  }

  async function review() {
    if (!state.selectedStructure) return;
    const requestedTopic = state.topic;
    const requestedParagraph = paragraph;
    const requestedStructure = state.selectedStructure;
    const requestedStructureId = requestedStructure.id;
    const requestId = reviewRequestSequence.current + 1;
    reviewRequestSequence.current = requestId;
    const data = await run("review", () => postApi<ReviewResult>("/api/ielts/review", { topic: requestedTopic, paragraph: requestedParagraph, structure: requestedStructure }));
    if (!data || reviewRequestSequence.current !== requestId) return;
    setState((prev) => (
      prev.topic === requestedTopic &&
      buildParagraph(prev.sentenceSlots) === requestedParagraph &&
      prev.selectedStructure?.id === requestedStructureId
        ? { ...prev, reviewResult: data }
        : prev
    ));
  }

  return (
    <main className="appShell">
      <PracticeToolbar updatedAt={state.updatedAt} saveStatus={saveStatus} onClear={clearPractice} />
      {error && <div className="errorBanner">{error}</div>}
      <div className="workspace">
        <nav className="flowRail card">
          {["输入题目", "选择立场", "选择论点", "内容展开", "段落结构", "句式填槽", "润色复盘"].map((step, index) => (
            <div key={step} className="flowStep"><span>{index + 1}</span>{step}</div>
          ))}
        </nav>
        <section className="workArea">
          <TopicInputPanel topic={state.topic} loading={loading === "analyze"} onTopicChange={handleTopicChange} onGenerate={generateStances} />
          {state.stances.length > 0 && <StanceCards stances={state.stances} selectedId={state.selectedStance?.id} loading={loading === "arguments"} onSelect={selectStance} />}
          {state.arguments.length > 0 && <ArgumentCards argumentsList={state.arguments} selectedId={state.selectedArgument?.id} loading={loading === "content"} onSelect={selectArgument} />}
          {state.contentGroups.length > 0 && <ContentExpansionPanel groups={state.contentGroups} selectedIds={state.selectedContentItems.map((item) => item.id)} onPickExpression={pickExpression} />}
          <StructureSelector selectedId={state.selectedStructure?.id} onSelect={selectStructure} />
          {state.sentenceSlots.length > 0 && <SentenceBuilder slots={state.sentenceSlots} loading={loading === "phrases"} onSlotChange={updateSlot} onGeneratePhrases={generatePhrases} />}
          <PolishAndReviewPanel paragraph={paragraph} polishResult={state.polishResult} reviewResult={state.reviewResult} loading={loading === "polish" || loading === "review"} onPolish={polish} onReview={review} />
        </section>
        <ParagraphPreview slots={state.sentenceSlots} phrases={state.phrases} />
      </div>
    </main>
  );
}
