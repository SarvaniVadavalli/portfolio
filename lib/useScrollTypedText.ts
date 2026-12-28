"use client";

import { useEffect, useState } from "react";

export function useScrollTypedText(
  text: string,
  active: boolean,
  durationMs: number,
  shouldReduceMotion: boolean
): { displayText: string; isComplete: boolean } {
  const [typedCount, setTypedCount] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion || !active) {
      return;
    }

    const total = text.length;
    if (total === 0) {
      return;
    }

    const intervalMs = Math.max(16, Math.floor(durationMs / total));
    let current = 0;

    const timer = window.setInterval(() => {
      current += 1;
      setTypedCount(current);
      if (current >= total) {
        window.clearInterval(timer);
      }
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [active, durationMs, shouldReduceMotion, text]);

  if (shouldReduceMotion) {
    return { displayText: text, isComplete: true };
  }

  return {
    displayText: text.slice(0, typedCount),
    isComplete: typedCount >= text.length,
  };
}
