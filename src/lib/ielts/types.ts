export type QuestionType =
  | "agree_disagree"
  | "advantages_disadvantages"
  | "problem_solution"
  | "discuss_both_views"
  | "unknown";

export type ExpressionLevel = "simple" | "natural" | "academic" | "spoken";

export type SentenceRole =
  | "topic_sentence"
  | "reason_sentence"
  | "mechanism_sentence"
  | "example_sentence"
  | "result_sentence"
  | "concession_sentence"
  | "rebuttal_sentence"
  | "concluding_sentence";

export interface TopicAnalysis {
  questionType: QuestionType;
  topic: string;
  coreIssue: string;
}

export interface StanceCard {
  id: string;
  titleZh: string;
  summaryEn: string;
  explanationZh: string;
  recommended: boolean;
  riskZh: string;
}

export interface AnalyzeResponse {
  analysis: TopicAnalysis;
  stances: StanceCard[];
}

export interface ArgumentCard {
  id: string;
  titleZh: string;
  claimEn: string;
  whyItWorksZh: string;
  difficulty: "easy" | "medium" | "hard";
  suitableParagraph: "body1" | "body2" | "either";
}

export interface ArgumentsResponse {
  arguments: ArgumentCard[];
}

export interface LeveledExpression {
  simple: string;
  natural: string;
  academic: string;
}

export interface ContentExpansionItem {
  id: string;
  function: "reason" | "mechanism" | "result" | "example" | "concession" | "rebuttal" | "conclusion";
  titleZh: string;
  meaningZh: string;
  expressions: LeveledExpression;
}

export interface ContentExpansionGroup {
  function: ContentExpansionItem["function"];
  titleZh: string;
  items: ContentExpansionItem[];
}

export interface ContentResponse {
  groups: ContentExpansionGroup[];
}

export interface PhraseSuggestion {
  id: string;
  phrase: string;
  meaningZh: string;
  usageZh: string;
  example: string;
}

export interface PhrasesResponse {
  phrases: PhraseSuggestion[];
}

export interface SentenceSlot {
  id: string;
  role: SentenceRole;
  labelZh: string;
  template: string;
  value: string;
  sourceItemId?: string;
}

export interface ParagraphStructure {
  id: string;
  titleZh: string;
  descriptionZh: string;
  sentenceRoles: Array<Pick<SentenceSlot, "id" | "role" | "labelZh" | "template">>;
}

export interface PolishChange {
  before: string;
  after: string;
  reasonZh: string;
}

export interface PolishResult {
  polishedParagraph: string;
  changes: PolishChange[];
}

export interface ReviewResult {
  structureZh: string;
  sentenceFunctions: Array<{ sentence: string; functionZh: string }>;
  keyPhrases: Array<{ phrase: string; meaningZh: string; transferableZh: string }>;
  nextPracticeZh: string[];
}

export interface PracticeState {
  topic: string;
  analysis: TopicAnalysis | null;
  stances: StanceCard[];
  selectedStance: StanceCard | null;
  arguments: ArgumentCard[];
  selectedArgument: ArgumentCard | null;
  contentGroups: ContentExpansionGroup[];
  selectedContentItems: ContentExpansionItem[];
  phrases: PhraseSuggestion[];
  selectedStructure: ParagraphStructure | null;
  sentenceSlots: SentenceSlot[];
  paragraphDraft: string;
  polishResult: PolishResult | null;
  reviewResult: ReviewResult | null;
  updatedAt: string | null;
}
