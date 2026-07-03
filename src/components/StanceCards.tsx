"use client";

import type { StanceCard } from "@/lib/ielts/types";

interface StanceCardsProps {
  stances: StanceCard[];
  selectedId?: string;
  loading: boolean;
  onSelect: (stance: StanceCard) => void;
}

export function StanceCards({ stances, selectedId, loading, onSelect }: StanceCardsProps) {
  return (
    <section className="card sectionBlock">
      <div className="sectionHeader"><span className="stepBadge">2</span><div><h2>选择立场</h2><p>选择一个适合展开的写作方向。</p></div></div>
      <div className="cardGrid">
        {stances.map((stance) => (
          <button
            key={stance.id}
            className={`choiceCard ${selectedId === stance.id ? "selected" : ""}`}
            type="button"
            aria-pressed={selectedId === stance.id}
            disabled={loading}
            onClick={() => onSelect(stance)}
          >
            <strong>{stance.titleZh}{stance.recommended ? " · 推荐" : ""}</strong>
            <span>{stance.summaryEn}</span>
            <small>{stance.explanationZh}</small>
            <small className="mutedText">风险：{stance.riskZh}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
