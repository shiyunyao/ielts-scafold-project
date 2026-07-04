import { StrictMode, type ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { createInitialPracticeState } from "@/lib/ielts/structures";
import { PRACTICE_STORAGE_KEY, usePracticePersistence } from "@/hooks/usePracticePersistence";

describe("usePracticePersistence", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it("hydrates saved practice from localStorage", () => {
    localStorage.setItem(
      PRACTICE_STORAGE_KEY,
      JSON.stringify({ ...createInitialPracticeState(), topic: "Some IELTS topic", updatedAt: "2026-07-03T00:00:00.000Z" })
    );

    const { result } = renderHook(() => usePracticePersistence(createInitialPracticeState()));

    expect(result.current.state.topic).toBe("Some IELTS topic");
    expect(result.current.hasHydrated).toBe(true);
  });

  it("does not save on mount in StrictMode", () => {
    const wrapper = ({ children }: { children: ReactNode }) => <StrictMode>{children}</StrictMode>;

    renderHook(() => usePracticePersistence(createInitialPracticeState()), { wrapper });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(localStorage.getItem(PRACTICE_STORAGE_KEY)).toBeNull();
  });

  it("does not rewrite hydrated state on mount in StrictMode", () => {
    const existingPractice = JSON.stringify({
      ...createInitialPracticeState(),
      topic: "Existing topic",
      updatedAt: "2026-07-03T00:00:00.000Z",
    });
    localStorage.setItem(PRACTICE_STORAGE_KEY, existingPractice);
    const wrapper = ({ children }: { children: ReactNode }) => <StrictMode>{children}</StrictMode>;

    renderHook(() => usePracticePersistence(createInitialPracticeState()), { wrapper });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(localStorage.getItem(PRACTICE_STORAGE_KEY)).toBe(existingPractice);
  });

  it("saves changes after debounce", () => {
    const { result } = renderHook(() => usePracticePersistence(createInitialPracticeState()));

    act(() => {
      result.current.setState((prev) => ({ ...prev, topic: "New topic" }));
    });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    const saved = JSON.parse(localStorage.getItem(PRACTICE_STORAGE_KEY) || "{}");
    expect(saved.topic).toBe("New topic");
    expect(saved.updatedAt).toEqual(expect.any(String));
  });

  it("saves StrictMode changes after debounce", () => {
    const wrapper = ({ children }: { children: ReactNode }) => <StrictMode>{children}</StrictMode>;
    const { result } = renderHook(() => usePracticePersistence(createInitialPracticeState()), { wrapper });

    act(() => {
      result.current.setState((prev) => ({ ...prev, topic: "New topic" }));
    });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    const saved = JSON.parse(localStorage.getItem(PRACTICE_STORAGE_KEY) || "{}");
    expect(saved.topic).toBe("New topic");
    expect(saved.updatedAt).toEqual(expect.any(String));
  });

  it("ignores corrupted localStorage JSON safely", () => {
    localStorage.setItem(PRACTICE_STORAGE_KEY, "not json");

    const { result } = renderHook(() => usePracticePersistence(createInitialPracticeState()));

    expect(result.current.state).toEqual(createInitialPracticeState());
    expect(localStorage.getItem(PRACTICE_STORAGE_KEY)).toBeNull();
  });

  it("does not keep resaving after updating last saved time", () => {
    vi.setSystemTime(new Date("2026-07-03T00:00:00.000Z"));
    const { result } = renderHook(() => usePracticePersistence(createInitialPracticeState()));

    act(() => {
      result.current.setState((prev) => ({ ...prev, topic: "New topic" }));
    });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    const firstSaved = JSON.parse(localStorage.getItem(PRACTICE_STORAGE_KEY) || "{}");
    expect(firstSaved.updatedAt).toBe("2026-07-03T00:00:00.300Z");

    vi.setSystemTime(new Date("2026-07-03T00:00:01.000Z"));
    act(() => {
      vi.advanceTimersByTime(500);
    });

    const secondSaved = JSON.parse(localStorage.getItem(PRACTICE_STORAGE_KEY) || "{}");
    expect(secondSaved.updatedAt).toBe("2026-07-03T00:00:00.300Z");
  });

  it("clears saved practice", () => {
    const { result } = renderHook(() => usePracticePersistence(createInitialPracticeState()));

    act(() => {
      result.current.setState((prev) => ({ ...prev, topic: "New topic" }));
      vi.advanceTimersByTime(500);
    });

    act(() => {
      result.current.clearPractice();
    });

    expect(localStorage.getItem(PRACTICE_STORAGE_KEY)).toBeNull();
    expect(result.current.state.topic).toBe("");
  });
});
