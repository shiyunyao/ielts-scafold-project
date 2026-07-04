import type { ParagraphStructure, PracticeState } from "./types";

export const PARAGRAPH_STRUCTURES: ParagraphStructure[] = [
  {
    id: "causal",
    titleZh: "因果展开",
    descriptionZh: "从观点出发，解释原因、机制和结果，适合大多数 Agree / Disagree 主体段。",
    sentenceRoles: [
      {
        id: "topic",
        role: "topic_sentence",
        labelZh: "主旨句",
        template: "One major reason is that {idea}.",
      },
      {
        id: "reason",
        role: "reason_sentence",
        labelZh: "原因句",
        template: "This is because {idea}.",
      },
      {
        id: "mechanism",
        role: "mechanism_sentence",
        labelZh: "机制句",
        template: "When this happens, {idea}.",
      },
      {
        id: "result",
        role: "result_sentence",
        labelZh: "结果句",
        template: "As a result, {idea}.",
      },
      {
        id: "conclusion",
        role: "concluding_sentence",
        labelZh: "小结句",
        template: "This explains why {idea}.",
      },
    ],
  },
  {
    id: "progressive",
    titleZh: "递进增强",
    descriptionZh: "先给基础原因，再递进到更广泛影响，适合从个人到社会的展开。",
    sentenceRoles: [
      { id: "topic", role: "topic_sentence", labelZh: "主旨句", template: "A key point is that {idea}." },
      { id: "detail", role: "reason_sentence", labelZh: "解释句", template: "More specifically, {idea}." },
      { id: "broader", role: "mechanism_sentence", labelZh: "递进句", template: "Beyond this, {idea}." },
      { id: "result", role: "result_sentence", labelZh: "结果句", template: "Consequently, {idea}." },
    ],
  },
  {
    id: "concession_rebuttal",
    titleZh: "让步反驳",
    descriptionZh: "先承认争议，再回到核心立场，适合部分同意和平衡观点。",
    sentenceRoles: [
      { id: "concession", role: "concession_sentence", labelZh: "让步句", template: "Admittedly, {idea}." },
      { id: "turn", role: "rebuttal_sentence", labelZh: "转折句", template: "However, this view overlooks the fact that {idea}." },
      { id: "support", role: "reason_sentence", labelZh: "支撑句", template: "In practice, {idea}." },
      { id: "conclusion", role: "concluding_sentence", labelZh: "回扣句", template: "Therefore, {idea}." },
    ],
  },
  {
    id: "example",
    titleZh: "举例展开",
    descriptionZh: "用具体场景支撑观点，适合用户缺少抽象论证时完成表达。",
    sentenceRoles: [
      { id: "topic", role: "topic_sentence", labelZh: "主旨句", template: "This argument can be seen in the way {idea}." },
      { id: "example", role: "example_sentence", labelZh: "例子句", template: "For example, {idea}." },
      { id: "mechanism", role: "mechanism_sentence", labelZh: "解释句", template: "This example shows that {idea}." },
      { id: "result", role: "result_sentence", labelZh: "结果句", template: "As a result, {idea}." },
    ],
  },
];

export function createInitialPracticeState(): PracticeState {
  return {
    topic: "",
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
    updatedAt: null,
  };
}
