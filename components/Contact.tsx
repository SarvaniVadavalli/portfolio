"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { ArrowUpRight } from "lucide-react";
import { contactCopy } from "@/data/contact";
import { profile } from "@/data/profile";
import { useScrollTypedText } from "@/lib/useScrollTypedText";

const ease = [0.2, 0.7, 0.2, 1] as const;

function isUsableValue(val?: string): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  return trimmed.length > 0 && !trimmed.toUpperCase().includes("TODO");
}

function formatDisplayUrl(href: string): string {
  if (!isUsableValue(href)) {
    return "placeholder";
  }
  return href
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/+$/, "");
}

export function Contact() {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement>(null);
  const emailRef = useRef<HTMLAnchorElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  const inView = useInView(sectionRef, { once: true, amount: 0.2 });

  const { displayText: typedCommand, isComplete: commandDone } =
    useScrollTypedText(contactCopy.command, inView, 400, shouldReduceMotion);

  const [copyState, setCopyState] = useState<"idle" | "copied" | "selected">(
    "idle"
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const email = isUsableValue(profile.links.email) ? profile.links.email : null;

  const rawRows = [
    { label: "github", href: profile.links.github, optional: false },
    { label: "linkedin", href: profile.links.linkedin, optional: false },
    { label: "leetcode", href: profile.links.leetcode, optional: true },
  ];

  const linkRows = rawRows.filter(
    (row) => !row.optional || isUsableValue(row.href)
  );

  const headingWords = contactCopy.heading.split(" ");
  const isRevealed = shouldReduceMotion || inView;
  const rowsReady = shouldReduceMotion || commandDone;

  const scheduleResetCopy = () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyState("idle");
      copyTimerRef.current = null;
    }, 2000);
  };

  const selectEmailFallback = () => {
    const el = emailRef.current;
    const selection = window.getSelection();
    if (el && selection) {
      const range = document.createRange();
      range.selectNodeContents(el);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    setCopyState("selected");
    scheduleResetCopy();
  };

  const handleCopyEmail = async () => {
    if (!email) return;

    try {
      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(email);
        setCopyState("copied");
        scheduleResetCopy();
        return;
      }
      selectEmailFallback();
    } catch {
      selectEmailFallback();
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 pb-12 md:pb-16"
    >
      {/* Top entrance rule sweeping left-to-right on scroll */}
      <div className="relative mb-12 h-px w-full overflow-hidden sm:mb-16" aria-hidden="true">
        <m.span
          initial={{ scaleX: shouldReduceMotion ? 1 : 0 }}
          animate={{ scaleX: isRevealed ? 1 : 0 }}
          transition={
            shouldReduceMotion ? { duration: 0 } : { duration: 0.7, ease }
          }
          className="block h-full w-full origin-left bg-border"
        />
        <m.span
          initial={{ scaleX: shouldReduceMotion ? 1 : 0 }}
          animate={{ scaleX: isRevealed ? 1 : 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.65, delay: 0.1, ease }
          }
          className="absolute left-0 top-0 h-full w-24 origin-left bg-accent"
        />
      </div>

      <m.div
        initial={
          shouldReduceMotion
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 0, y: 24, scale: 0.985 }
        }
        animate={
          isRevealed
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 0, y: 24, scale: 0.985 }
        }
        transition={
          shouldReduceMotion ? { duration: 0 } : { duration: 0.6, ease }
        }
        className="grid grid-cols-1 items-start gap-12 md:grid-cols-2 md:gap-16"
      >
        {/* LEFT COLUMN */}
        <div>
          <m.p
            initial={
              shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }
            }
            animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={
              shouldReduceMotion ? { duration: 0 } : { duration: 0.45, ease }
            }
            className="mb-4 font-mono text-[13px] font-medium text-accent sm:mb-5"
          >
            {contactCopy.label}
          </m.p>

          <h2
            id="contact-heading"
            aria-label={contactCopy.heading}
            className="font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-text sm:text-[36px]"
          >
            {headingWords.map((word, idx) => (
              <m.span
                key={`${word}-${idx}`}
                initial={
                  shouldReduceMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 16 }
                }
                animate={
                  isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }
                }
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.5, delay: 0.08 + idx * 0.06, ease }
                }
                className="mr-[0.26em] inline-block last:mr-0"
              >
                {word}
              </m.span>
            ))}
          </h2>

          <m.p
            initial={
              shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }
            }
            animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.5, delay: 0.22, ease }
            }
            className="mt-4 max-w-[46ch] font-mono text-[14px] font-normal leading-[1.7] text-muted sm:text-[15px]"
          >
            {contactCopy.intro}
          </m.p>

          {email && (
            <m.div
              initial={
                shouldReduceMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 14 }
              }
              animate={
                isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }
              }
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.5, delay: 0.3, ease }
              }
              className="mt-7 flex flex-col items-start gap-1.5"
            >
              <a
                ref={emailRef}
                href={`mailto:${email}`}
                className="relative inline-flex min-h-[44px] items-center rounded-sm font-mono text-[17px] font-medium tracking-tight text-text transition-colors duration-200 hover:text-accent focus-visible:text-accent after:absolute after:bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-200 after:content-[''] hover:after:scale-x-100 focus-visible:after:scale-x-100 motion-reduce:after:transition-none sm:text-[22px] md:min-h-0 md:py-1 md:text-[18px] md:after:bottom-0 lg:text-[22px]"
              >
                {email}
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-sm font-mono text-[12px] font-medium transition-colors duration-200 sm:text-[13px] md:min-h-0 md:py-0.5 ${
                  copyState === "copied"
                    ? "text-accent"
                    : "text-muted hover:text-accent focus-visible:text-accent"
                }`}
              >
                {copyState === "copied"
                  ? contactCopy.copiedLabel
                  : contactCopy.copyLabel}
              </button>

              <span className="sr-only" aria-live="polite">
                {copyState === "copied"
                  ? contactCopy.copiedAnnouncement
                  : copyState === "selected"
                    ? contactCopy.selectedAnnouncement
                    : ""}
              </span>
            </m.div>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <m.div
          initial={
            shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
          }
          animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.55, delay: 0.14, ease }
          }
          className="md:pt-9"
        >
          <p
            aria-label={`$ ${contactCopy.command}`}
            className="font-mono text-[14px] font-medium text-muted"
          >
            <span className="text-accent" aria-hidden="true">
              $
            </span>{" "}
            <span className="relative inline-block" aria-hidden="true">
              <span className="invisible select-none">
                {contactCopy.command}
              </span>
              <span className="absolute inset-0">{typedCommand}</span>
            </span>
          </p>

          <ul className="mt-3 divide-y divide-border">
            {linkRows.map((row, index) => {
              const usable = isUsableValue(row.href);
              const displayText = formatDisplayUrl(row.href);

              return (
                <m.li
                  key={row.label}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 8 }
                  }
                  animate={
                    rowsReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }
                  }
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 0.3, delay: index * 0.06, ease }
                  }
                >
                  {usable ? (
                    <a
                      href={row.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-[52px] w-full items-center justify-between gap-4 rounded-sm py-3.5 font-mono text-[15px] sm:text-[16px]"
                    >
                      <span className="shrink-0 font-medium text-muted transition-colors duration-200 group-hover:text-accent group-focus-visible:text-accent">
                        {row.label}
                      </span>

                      <span className="flex min-w-0 items-center gap-2">
                        <span className="relative truncate text-text transition-colors duration-200 group-hover:text-accent group-focus-visible:text-accent after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-200 after:content-[''] group-hover:after:scale-x-100 group-focus-visible:after:scale-x-100 motion-reduce:after:transition-none">
                          {displayText}
                        </span>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0 text-text transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px] group-hover:text-accent group-focus-visible:translate-x-[2px] group-focus-visible:-translate-y-[2px] group-focus-visible:text-accent motion-reduce:transition-none"
                          aria-hidden="true"
                        />
                      </span>
                    </a>
                  ) : (
                    <div className="flex min-h-[52px] w-full items-center justify-between gap-4 py-3.5 font-mono text-[15px] text-muted sm:text-[16px]">
                      <span className="shrink-0 font-medium">{row.label}</span>
                      <span>{displayText}</span>
                    </div>
                  )}
                </m.li>
              );
            })}
          </ul>
        </m.div>
      </m.div>

      <footer className="mt-16 border-t border-border pt-8 font-mono text-[12px] font-medium text-muted sm:mt-24 sm:text-[13px]">
        <span>{contactCopy.copyright}</span>
      </footer>
    </section>
  );
}
