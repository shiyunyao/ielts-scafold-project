"use client";

import type { ParagraphStructure } from "@/lib/ielts/types";
import { PARAGRAPH_STRUCTURES } from "@/lib/ielts/structures";

interface StructureSelectorProps {
  selectedId?: string;
  onSelect: (structure: ParagraphStructure) => void;
}

export function StructureSelector({ selectedId, onSelect }: StructureSelectorProps) {
  return (
    <section className="card sectionBlock">
      <div className="sectionHeader"><span className="stepBadge">5</span><div><h2>段落结构</h2><p>选择句间逻辑，而不是孤立套句式。</p></div></div>
      <div className="cardGrid">
        {PARAGRAPH_STRUCTURES.map((structure) => (
          <button key={structure.id} className={`choiceCard ${selectedId === structure.id ? "selected" : ""}`} type="button" aria-pressed={selectedId === structure.id} onClick={() => onSelect(structure)}>
            <strong>{structure.titleZh}</strong>
            <span>{structure.descriptionZh}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
