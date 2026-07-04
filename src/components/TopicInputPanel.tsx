"use client";

interface TopicInputPanelProps {
  topic: string;
  loading: boolean;
  onTopicChange: (topic: string) => void;
  onGenerate: () => void;
}

export function TopicInputPanel({ topic, loading, onTopicChange, onGenerate }: TopicInputPanelProps) {
  return (
    <section className="card sectionBlock">
      <div className="sectionHeader">
        <span className="stepBadge">1</span>
        <div>
          <h2>输入题目</h2>
          <p>粘贴一道 IELTS Writing Task 2 题目，先生成立场卡。</p>
        </div>
      </div>
      <textarea
        className="topicTextarea"
        aria-label="IELTS Writing Task 2 题目"
        value={topic}
        onChange={(event) => onTopicChange(event.target.value)}
        placeholder="例如：Some people think that governments should restrict the use of private cars in cities. To what extent do you agree or disagree?"
      />
      <button className="primaryButton" type="button" disabled={!topic.trim() || loading} onClick={onGenerate}>
        {loading ? "生成中..." : "生成立场卡"}
      </button>
    </section>
  );
}
