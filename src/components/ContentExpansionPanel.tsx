"use client";

import type { ContentExpansionGroup, ContentExpansionItem, ExpressionLevel } from "@/lib/ielts/types";

interface ContentExpansionPanelProps {
  groups: ContentExpansionGroup[];
  selectedIds: string[];
  onPickExpression: (item: ContentExpansionItem, level: ExpressionLevel) => void;
}

const levels: Array<{ key: ExpressionLevel; label: string }> = [
  { key: "simple", label: "简单" },
  { key: "natural", label: "自然" },
  { key: "academic", label: "学术" },
];

export function ContentExpansionPanel({ groups, selectedIds, onPickExpression }: ContentExpansionPanelProps) {
  return (
    <section className="card sectionBlock">
      <div className="sectionHeader"><span className="stepBadge">4</span><div><h2>内容展开</h2><p>先决定说什么，再选择英文表达层级。</p></div></div>
      <div className="contentGroups">
        {groups.map((group) => (
          <div key={group.function} className="contentGroup">
            <h3>{group.titleZh}</h3>
            {group.items.map((item) => (
              <div key={item.id} className={`contentItem ${selectedIds.includes(item.id) ? "selectedSoft" : ""}`}>
                <strong>{item.titleZh}</strong>
                <p>{item.meaningZh}</p>
                <div className="levelButtons">
                  {levels.map((level) => (
                    <button key={level.key} type="button" onClick={() => onPickExpression(item, level.key)}>
                      {level.label}: {item.expressions[level.key as "simple" | "natural" | "academic"]}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
