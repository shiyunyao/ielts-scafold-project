"use client";

import type { SentenceSlot } from "@/lib/ielts/types";

interface SentenceBuilderProps {
  slots: SentenceSlot[];
  loading: boolean;
  onSlotChange: (slotId: string, value: string) => void;
  onGeneratePhrases: (slot: SentenceSlot) => void;
}

export function SentenceBuilder({ slots, loading, onSlotChange, onGeneratePhrases }: SentenceBuilderProps) {
  return (
    <section className="card sectionBlock">
      <div className="sectionHeader"><span className="stepBadge">6</span><div><h2>句式填槽</h2><p>点击内容表达或手动输入，逐句搭出段落。</p></div></div>
      <div className="slotList">
        {slots.map((slot) => (
          <label key={slot.id} className="slotRow">
            <span>{slot.labelZh}</span>
            <small>{slot.template}</small>
            <textarea value={slot.value} onChange={(event) => onSlotChange(slot.id, event.target.value)} placeholder="填入这个句子的核心内容" />
            <button type="button" disabled={loading} onClick={() => onGeneratePhrases(slot)}>
              {loading ? "生成中..." : "生成短语"}
            </button>
          </label>
        ))}
      </div>
    </section>
  );
}
