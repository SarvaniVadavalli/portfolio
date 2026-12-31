"use client";

import { useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { ArrowUpRight, Award, Trophy } from "lucide-react";
import { achievements } from "@/data/achievements";

const ease = [0.2, 0.7, 0.2, 1] as const;

function isUsableValue(val?: string): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  return trimmed.length > 0 && !trimmed.toUpperCase().includes("TODO");
}

export function Achievements() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="achievements"
      aria-labelledby="achievements-heading"
      className="scroll-mt-20 pb-16 md:pb-24"
    >
      <m.h2
        id="achievements-heading"
        initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.5, ease }}
        className="mb-8 font-mono text-[13px] font-medium text-accent sm:mb-10"
      >
        ~/achievements
      </m.h2>

      <ul className="divide-y divide-border">
        {achievements.map((item, index) => {
          const Icon = item.icon === "trophy" ? Trophy : Award;
          const hasDate = isUsableValue(item.date);
          const hasIssuer = isUsableValue(item.issuer);
          const hasUrl = isUsableValue(item.url);

          return (
            <m.li
              key={item.id}
              initial={
                shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.5, delay: index * 0.06, ease }
              }
              className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
            >
              <div className="flex items-start gap-3">
                <Icon
                  className="mt-1 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-3">
                  <h3 className="font-display text-[16px] font-semibold tracking-[-0.01em] text-text sm:text-[17px]">
                    {item.title}
                  </h3>
                  {hasIssuer && (
                    <span className="font-mono text-[12px] font-medium text-muted sm:text-[13px]">
                      {item.issuer}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-5 pl-7 sm:shrink-0 sm:justify-end sm:pl-0">
                {hasDate && (
                  <span className="font-mono text-[12px] font-medium text-muted sm:text-[13px]">
                    {item.date}
                  </span>
                )}

                {hasUrl ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${item.title}`}
                    className="relative inline-flex items-center gap-0.5 font-mono text-[12px] font-medium tracking-wide text-accent transition-colors duration-200 hover:text-text focus-visible:text-text after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-200 after:content-[''] hover:after:scale-x-100 focus-visible:after:scale-x-100 motion-reduce:after:transition-none sm:text-[13px]"
                  >
                    VIEW
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span
                    title="TODO: Add link in data/achievements.ts"
                    className="inline-flex items-center font-mono text-[12px] font-medium tracking-wide text-muted sm:text-[13px]"
                  >
                    VIEW
                  </span>
                )}
              </div>
            </m.li>
          );
        })}
      </ul>
    </section>
  );
}
