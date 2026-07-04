import { describe, expect, it } from "vitest";
import { buildParagraph, getMissingSlotLabels } from "@/lib/ielts/paragraph";
import type { SentenceSlot } from "@/lib/ielts/types";

const slots: SentenceSlot[] = [
  {
    id: "topic",
    role: "topic_sentence",
    labelZh: "主旨句",
    template: "One major reason is that {idea}.",
    value: "private cars create serious pressure on urban roads",
  },
  {
    id: "result",
    role: "result_sentence",
    labelZh: "结果句",
    template: "As a result, {effect}.",
    value: "commuters waste more time in traffic",
  },
];

describe("paragraph helpers", () => {
  it("builds a paragraph from filled sentence slots", () => {
    expect(buildParagraph(slots)).toBe(
      "One major reason is that private cars create serious pressure on urban roads. As a result, commuters waste more time in traffic."
    );
  });

  it("lists missing slot labels", () => {
    expect(getMissingSlotLabels([{ ...slots[0], value: "" }, slots[1]])).toEqual(["主旨句"]);
  });
});
