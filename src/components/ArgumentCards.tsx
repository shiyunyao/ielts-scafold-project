"use client";

import type { ArgumentCard } from "@/lib/ielts/types";

interface ArgumentCardsProps {
  argumentsList: ArgumentCard[];
  selectedId?: string;
  loading: boolean;
  onSelect: (argument: ArgumentCard) => void;
}

export function ArgumentCards({ argumentsList, selectedId, loading, onSelect }: ArgumentCardsProps) {
  return (
    <section className="card sectionBlock">
      <div className="sectionHeader"><span className="stepBadge">3</span><div><h2>选择论点</h2><p>选择一个主体段要展开的中心论点。</p></div></div>
      <div className="cardGrid">
        {argumentsList.map((argument) => (
          <button
            key={argument.id}
            className={`choiceCard ${selectedId === argument.id ? "selected" : ""}`}
            type="button"
            aria-pressed={selectedId === argument.id}
            disabled={loading}
            onClick={() => onSelect(argument)}
          >
            <strong>{argument.titleZh}</strong>
            <span>{argument.claimEn}</span>
            <small>{argument.whyItWorksZh}</small>
            <small className="mutedText">难度：{argument.difficulty} · 位置：{argument.suitableParagraph}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
