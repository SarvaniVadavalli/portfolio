"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface TypedPromptProps {
  prefix: string;
  command: string;
  durationMs?: number;
  onComplete?: () => void;
}

export function TypedPrompt({
  prefix,
  command,
  durationMs = 700,
  onComplete,
}: TypedPromptProps) {
  const shouldReduceMotion = useReducedMotion();
  const [typedCount, setTypedCount] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (shouldReduceMotion) {
      onCompleteRef.current?.();
      return;
    }

    const intervalMs = Math.max(20, Math.floor(durationMs / command.length));
    let current = 0;

    const timer = window.setInterval(() => {
      current += 1;
      setTypedCount(current);
      if (current >= command.length) {
        window.clearInterval(timer);
        onCompleteRef.current?.();
      }
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [command, durationMs, shouldReduceMotion]);

  const visibleCount = shouldReduceMotion ? command.length : typedCount;

  return (
    <p
      className="inline-flex items-center font-mono text-[12px] sm:text-[13px] font-medium text-muted"
      aria-label={`${prefix} ${command}`}
    >
      <span className="text-accent">{prefix}</span>
      <span className="mx-1 text-muted">$</span>
      <span className="text-text">{command.slice(0, visibleCount)}</span>
      <span
        aria-hidden="true"
        className="ml-1 inline-block h-3.5 w-2 bg-accent align-middle animate-pulse motion-reduce:animate-none"
      />
    </p>
  );
}
