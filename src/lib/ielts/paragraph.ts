import type { ParagraphStructure, SentenceSlot } from "./types";

export function createSlotsFromStructure(structure: ParagraphStructure): SentenceSlot[] {
  return structure.sentenceRoles.map((role) => ({
    ...role,
    value: "",
  }));
}

export function renderSentence(slot: SentenceSlot): string {
  const value = slot.value.trim();
  if (!value) return "";
  return slot.template.replace("{idea}", value).replace("{effect}", value).trim();
}

export function buildParagraph(slots: SentenceSlot[]): string {
  return slots.map(renderSentence).filter(Boolean).join(" ");
}

export function getMissingSlotLabels(slots: SentenceSlot[]): string[] {
  return slots.filter((slot) => !slot.value.trim()).map((slot) => slot.labelZh);
}
