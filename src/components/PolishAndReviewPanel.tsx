"use client";

import type { PolishResult, ReviewResult } from "@/lib/ielts/types";

interface PolishAndReviewPanelProps {
  paragraph: string;
  polishResult: PolishResult | null;
  reviewResult: ReviewResult | null;
  loading: boolean;
  onPolish: () => void;
  onReview: () => void;
}

export function PolishAndReviewPanel({ paragraph, polishResult, reviewResult, loading, onPolish, onReview }: PolishAndReviewPanelProps) {
  return (
    <section className="card sectionBlock">
      <div className="sectionHeader"><span className="stepBadge">7</span><div><h2>润色与复盘</h2><p>保留内容逻辑，优化表达，并解释为什么这样写。</p></div></div>
      <div className="actionRow">
        <button className="primaryButton" type="button" disabled={!paragraph || loading} onClick={onPolish}>润色段落</button>
        <button className="secondaryButton" type="button" disabled={!paragraph || loading} onClick={onReview}>学习复盘</button>
      </div>
      {polishResult && (
        <div className="resultBlock">
          <h3>润色版本</h3>
          <p>{polishResult.polishedParagraph}</p>
          {polishResult.changes.map((change, index) => (
            <div key={`${change.before}-${index}`} className="changeBlock">
              <strong>{change.before} → {change.after}</strong>
              <small>{change.reasonZh}</small>
            </div>
          ))}
        </div>
      )}
      {reviewResult && (
        <div className="resultBlock">
          <h3>复盘</h3>
          <p>{reviewResult.structureZh}</p>
          <h4>可迁移表达</h4>
          {reviewResult.keyPhrases.map((item) => <p key={item.phrase}><strong>{item.phrase}</strong>：{item.transferableZh}</p>)}
          <h4>下次训练</h4>
          <ul>{reviewResult.nextPracticeZh.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      )}
    </section>
  );
}
