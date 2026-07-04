"use client";

interface PracticeToolbarProps {
  updatedAt: string | null;
  saveStatus: "idle" | "saving" | "saved";
  onClear: () => void;
}

export function PracticeToolbar({ updatedAt, saveStatus, onClear }: PracticeToolbarProps) {
  return (
    <header className="toolbar">
      <div>
        <p className="eyebrow">IELTS Expression Scaffold</p>
        <h1>Writing Task 2 主体段搭建器</h1>
      </div>
      <div className="toolbarActions">
        <span className="pill">LLM: server-side DeepSeek</span>
        <span className="pill">
          {saveStatus === "saving" ? "保存中" : saveStatus === "saved" ? "已自动保存" : "等待编辑"}
          {updatedAt ? ` · ${new Date(updatedAt).toLocaleString("zh-CN")}` : ""}
        </span>
        <button className="secondaryButton" type="button" onClick={onClear}>清空练习</button>
      </div>
    </header>
  );
}
