"use client";

import { useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { skillGroups, type SkillGroup } from "@/data/skills";
import { useScrollTypedText } from "@/lib/useScrollTypedText";

const ease = [0.2, 0.7, 0.2, 1] as const;

function SkillGroupBlock({ group }: { group: SkillGroup }) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const groupRef = useRef<HTMLDivElement>(null);
  const inView = useInView(groupRef, { once: true, amount: 0.35 });

  const { displayText, isComplete } = useScrollTypedText(
    group.command,
    inView,
    400,
    shouldReduceMotion
  );

  const [activeItemName, setActiveItemName] = useState<string | null>(null);
  const pointerDownRef = useRef(false);
  const pointerTypeRef = useRef<string>("mouse");

  const activeMappedSkill = group.items.find(
    (item) => item.name === activeItemName && Boolean(item.usedIn)
  );

  return (
    <div ref={groupRef} className="relative pl-4 sm:pl-5">
      {/* Thin vertical accent line filling top-to-bottom on scroll */}
      <m.span
        aria-hidden="true"
        initial={{ scaleY: shouldReduceMotion ? 1 : 0 }}
        animate={{ scaleY: shouldReduceMotion || inView ? 1 : 0 }}
        transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.55, ease }}
        className="absolute bottom-0 left-0 top-0.5 w-[2px] origin-top bg-accent"
      />

      {/* Typed terminal prompt line: $ ls <group>/ */}
      <h3
        aria-label={`$ ${group.command}`}
        className="font-mono text-[13px] font-medium text-muted"
      >
        <span className="text-accent" aria-hidden="true">
          $
        </span>{" "}
        <span className="relative inline-block" aria-hidden="true">
          <span className="invisible select-none">{group.command}</span>
          <span className="absolute inset-0">{displayText}</span>
        </span>
      </h3>

      {/* Staggered skill items printing after prompt finishes */}
      <ul className="mt-2.5 flex flex-wrap gap-x-6 gap-y-2.5">
        {group.items.map((item, index) => {
          const isActive = activeItemName === item.name;
          const showTag = isActive && Boolean(item.usedIn);

          return (
            <m.li
              key={item.name}
              initial={
                shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }
              }
              animate={
                shouldReduceMotion || isComplete
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 8 }
              }
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.28, delay: index * 0.04, ease }
              }
              className="sm:relative"
            >
              <button
                type="button"
                aria-describedby={
                  showTag
                    ? `skill-tag-${group.category}-${item.name}`
                    : undefined
                }
                onPointerDown={(e) => {
                  pointerDownRef.current = true;
                  pointerTypeRef.current = e.pointerType;
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") {
                    setActiveItemName(item.name);
                  }
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") {
                    setActiveItemName((curr) =>
                      curr === item.name ? null : curr
                    );
                  }
                }}
                onFocus={() => {
                  if (!pointerDownRef.current) {
                    setActiveItemName(item.name);
                  }
                }}
                onBlur={() => {
                  setActiveItemName((curr) =>
                    curr === item.name ? null : curr
                  );
                  pointerDownRef.current = false;
                }}
                onKeyDown={(e) => {
                  if (e.key === "Tab") {
                    pointerDownRef.current = false;
                  } else if (e.key === "Escape") {
                    setActiveItemName(null);
                  }
                }}
                onClick={() => {
                  if (
                    pointerTypeRef.current === "touch" ||
                    pointerTypeRef.current === "pen"
                  ) {
                    setActiveItemName((curr) =>
                      curr === item.name ? null : item.name
                    );
                  }
                  pointerDownRef.current = false;
                }}
                className={`relative inline-flex min-h-[40px] cursor-pointer items-center font-mono text-[14px] font-normal leading-[1.7] text-text after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:bg-accent after:transition-transform after:duration-200 after:content-[''] hover:after:scale-x-100 focus-visible:after:scale-x-100 motion-reduce:after:transition-none sm:min-h-0 sm:text-[15px] ${
                  isActive ? "after:scale-x-100" : "after:scale-x-0"
                }`}
              >
                {item.name}
              </button>

              {/* Desktop hover/focus tag directly beneath the item */}
              {showTag && item.usedIn && (
                <m.span
                  id={`skill-tag-${group.category}-${item.name}`}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: -2 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    shouldReduceMotion ? { duration: 0 } : { duration: 0.16, ease }
                  }
                  className="pointer-events-none absolute left-0 top-full z-20 mt-1 hidden items-center gap-1 whitespace-nowrap font-mono text-[11px] font-medium text-muted sm:inline-flex"
                >
                  <span>{item.name}</span>
                  <span className="text-accent" aria-hidden="true">
                    →
                  </span>
                  <span className="text-text">{item.usedIn}</span>
                </m.span>
              )}
            </m.li>
          );
        })}
      </ul>

      {/* Mobile tap/focus tag slot (reserved height prevents layout shift & overflow at 360px) */}
      <div className="mt-1.5 h-4 sm:hidden">
        {activeMappedSkill?.usedIn && (
          <m.p
            initial={
              shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -2 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={
              shouldReduceMotion ? { duration: 0 } : { duration: 0.16, ease }
            }
            className="font-mono text-[11px] font-medium text-muted"
          >
            <span>{activeMappedSkill.name}</span>{" "}
            <span className="text-accent" aria-hidden="true">
              →
            </span>{" "}
            <span className="text-text">{activeMappedSkill.usedIn}</span>
          </m.p>
        )}
      </div>
    </div>
  );
}

export function Skills() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="stack"
      aria-labelledby="stack-heading"
      className="scroll-mt-20 pb-16 md:pb-24"
    >
      <m.h2
        id="stack-heading"
        initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.5, ease }}
        className="mb-8 font-mono text-[13px] font-medium text-accent sm:mb-10"
      >
        ~/stack
      </m.h2>

      <div className="space-y-6 sm:space-y-9">
        {skillGroups.map((group) => (
          <SkillGroupBlock key={group.category} group={group} />
        ))}
      </div>
    </section>
  );
}
