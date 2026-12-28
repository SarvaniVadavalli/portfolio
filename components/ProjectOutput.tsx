"use client";

import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import type { ProjectOutputData } from "@/data/projects";

interface ProjectOutputProps {
  id: string;
  filename: string;
  output: ProjectOutputData;
}

const ease = [0.2, 0.7, 0.2, 1] as const;

function formatOutputJson(output: ProjectOutputData): string {
  const stackInline = `[${output.stack.map((s) => JSON.stringify(s)).join(", ")}]`;
  return [
    "{",
    `  "status": ${JSON.stringify(output.status)},`,
    `  "stack": ${stackInline},`,
    `  "highlight": ${JSON.stringify(output.highlight)}`,
    "}",
  ].join("\n");
}

export function ProjectOutput({ id, filename, output }: ProjectOutputProps) {
  const shouldReduceMotion = useReducedMotion();
  const formattedJson = useMemo(() => formatOutputJson(output), [output]);
  const [typedChars, setTypedChars] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) {
      return;
    }

    const total = formattedJson.length;
    const steps = 20;
    const intervalMs = Math.max(16, Math.floor(400 / steps));
    const increment = Math.max(1, Math.ceil(total / steps));
    let current = 0;

    const timer = window.setInterval(() => {
      current = Math.min(total, current + increment);
      setTypedChars(current);
      if (current >= total) {
        window.clearInterval(timer);
      }
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [formattedJson, shouldReduceMotion]);

  const visibleJson = shouldReduceMotion
    ? formattedJson
    : formattedJson.slice(0, typedChars);

  return (
    <m.div
      id={id}
      role="region"
      aria-label={`Terminal output for ${filename}`}
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.2, ease }}
      className="mt-3.5 rounded-md border border-border bg-surface p-3.5 font-mono text-[12px] leading-[1.6] sm:text-[13px]"
    >
      <p className="text-muted">
        <span className="text-accent">$</span> cat {filename}
      </p>

      <div className="relative mt-1.5">
        {/* Invisible sizer prevents height shifts while characters type in */}
        <pre
          aria-hidden="true"
          className="invisible select-none whitespace-pre-wrap break-words font-mono text-text"
        >
          {formattedJson}
        </pre>
        <pre className="absolute inset-0 whitespace-pre-wrap break-words font-mono text-text">
          {visibleJson}
        </pre>
      </div>
    </m.div>
  );
}
