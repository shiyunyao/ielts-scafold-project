"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PracticeState } from "@/lib/ielts/types";
import { createInitialPracticeState } from "@/lib/ielts/structures";

export const PRACTICE_STORAGE_KEY = "ielts-expression-scaffold:current-practice";

type SaveStatus = "idle" | "saving" | "saved";

type StateUpdater = PracticeState | ((previous: PracticeState) => PracticeState);

export function usePracticePersistence(initialState: PracticeState) {
  const [state, setStateInternal] = useState<PracticeState>(() => {
    if (typeof window === "undefined") return initialState;
    const raw = window.localStorage.getItem(PRACTICE_STORAGE_KEY);
    if (!raw) return initialState;
    try {
      return { ...initialState, ...JSON.parse(raw) } as PracticeState;
    } catch {
      window.localStorage.removeItem(PRACTICE_STORAGE_KEY);
      return initialState;
    }
  });
  const [hasHydrated] = useState(true);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const skipNextSaveRef = useRef(true);
  const skipInternalUpdateSaveRef = useRef(false);

  const setState = useCallback((updater: StateUpdater) => {
    setStateInternal((previous) =>
      typeof updater === "function" ? (updater as (previous: PracticeState) => PracticeState)(previous) : updater
    );
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    if (skipInternalUpdateSaveRef.current) {
      skipInternalUpdateSaveRef.current = false;
      return;
    }

    setSaveStatus("saving");
    const timeout = window.setTimeout(() => {
      const nextState = { ...state, updatedAt: new Date().toISOString() };
      window.localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(nextState));
      skipInternalUpdateSaveRef.current = true;
      setStateInternal(nextState);
      setSaveStatus("saved");
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [state]);

  const clearPractice = useCallback(() => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(PRACTICE_STORAGE_KEY);
    }
    skipNextSaveRef.current = true;
    setStateInternal(createInitialPracticeState());
    setSaveStatus("idle");
  }, []);

  return { state, setState, clearPractice, hasHydrated, saveStatus };
}
