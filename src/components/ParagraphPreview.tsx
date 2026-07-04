"use client";

import type { PhraseSuggestion, SentenceSlot } from "@/lib/ielts/types";
import { buildParagraph, getMissingSlotLabels, renderSentence } from "@/lib/ielts/paragraph";

interface ParagraphPreviewProps {
  slots: SentenceSlot[];
  phrases: PhraseSuggestion[];
}

export function ParagraphPreview({ slots, phrases }: ParagraphPreviewProps) {
  const paragraph = buildParagraph(slots);
  const missing = getMissingSlotLabels(slots);

  return (
    <aside className="card previewPanel">
      <h2>实时段落预览</h2>
      <p className="paragraphText">{paragraph || "选择结构并填入槽位后，这里会显示完整主体段。"}</p>
      <div className="sentenceList">
        {slots.map((slot) => (
          <div key={slot.id} className="sentencePreview">
            <span className="pill">{slot.labelZh}</span>
            <p>{renderSentence(slot) || "尚未完成"}</p>
          </div>
        ))}
      </div>
      {missing.length > 0 && <p className="warningText">未完成：{missing.join("、")}</p>}
      <h3>短语候选</h3>
      <div className="phraseList">
        {phrases.map((phrase) => <span key={phrase.id} className="pill">{phrase.phrase}</span>)}
      </div>
    </aside>
  );
}
