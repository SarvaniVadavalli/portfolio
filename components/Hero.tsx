"use client";

import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { FileText, Mail } from "lucide-react";
import { profile } from "@/data/profile";
import { HeroSpotlight } from "./HeroSpotlight";
import { PhotoFrame } from "./PhotoFrame";
import { TypedPrompt } from "./TypedPrompt";

const ease = [0.2, 0.7, 0.2, 1] as const;

export function Hero() {
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const headingWords = profile.heading.split(" ");
  const underlineDelay = (headingWords.length - 1) * 0.06 + 0.35;
  const email = profile.links.email.trim();

  const textTransformVariants = {
    hidden: shouldReduceMotion ? { y: 0 } : { y: 10 },
    visible: (delay: number) => ({
      y: 0,
      transition: shouldReduceMotion
        ? { duration: 0 }
        : { duration: 0.45, delay, ease },
    }),
  };

  const wordVariants = {
    hidden: shouldReduceMotion ? { y: 0 } : { y: 12 },
    visible: (index: number) => ({
      y: 0,
      transition: shouldReduceMotion
        ? { duration: 0 }
        : { duration: 0.45, delay: index * 0.06, ease },
    }),
  };

  const fadeUpVariants = {
    hidden: shouldReduceMotion
      ? { opacity: 1, y: 0 }
      : { opacity: 0, y: 12 },
    visible: (delay: number) => ({
      opacity: 1,
      y: 0,
      transition: shouldReduceMotion
        ? { duration: 0 }
        : { duration: 0.45, delay, ease },
    }),
  };

  return (
    <section
      ref={sectionRef}
      id="whoami"
      aria-label="Introduction"
      className="relative py-16 md:py-24"
    >
      <HeroSpotlight containerRef={sectionRef} />

      <div className="relative z-10 grid grid-cols-1 items-start gap-10 md:grid-cols-[1.35fr_0.9fr] md:gap-12">
        {/* Left column */}
        <div className="flex flex-col">
          <TypedPrompt prefix={`${profile.handle}:~`} command="whoami" />

          <h1
            aria-label={profile.heading}
            className="mt-5 text-[40px] font-semibold leading-[1.05] tracking-[-0.03em] text-text sm:text-[64px]"
          >
            {headingWords.map((word, index) => {
              const isName = word.startsWith(profile.shortName);
              const trailing = isName ? word.slice(profile.shortName.length) : "";

              return (
                <m.span
                  key={`${word}-${index}`}
                  custom={index}
                  initial="hidden"
                  animate="visible"
                  variants={wordVariants}
                  className="mr-[0.26em] inline-block last:mr-0"
                >
                  {isName ? (
                    <>
                      <span className="relative inline-block">
                        {profile.shortName}
                        <m.span
                          aria-hidden="true"
                          initial={{ scaleX: shouldReduceMotion ? 1 : 0 }}
                          animate={{ scaleX: 1 }}
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { duration: 0.5, delay: underlineDelay, ease }
                          }
                          className="absolute -bottom-1 left-0 h-[2px] w-full origin-left bg-accent"
                        />
                      </span>
                      {trailing}
                    </>
                  ) : (
                    word
                  )}
                </m.span>
              );
            })}
          </h1>

          <m.p
            custom={0.08}
            initial="hidden"
            animate="visible"
            variants={textTransformVariants}
            className="mt-4 font-mono text-[16px] font-medium leading-snug text-text sm:text-[18px]"
          >
            {profile.role}
          </m.p>

          <m.p
            custom={0.14}
            initial="hidden"
            animate="visible"
            variants={textTransformVariants}
            className="mt-4 max-w-[60ch] font-mono text-[14px] font-normal leading-[1.7] text-muted sm:text-[15px]"
          >
            {profile.intro}
          </m.p>

          <m.div
            custom={0.2}
            initial="hidden"
            animate="visible"
            variants={fadeUpVariants}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            {profile.links.resume ? (
              <a
                href={profile.links.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-accent bg-accent-soft px-4 font-mono text-[13px] font-medium text-text transition-colors duration-200 hover:border-accent"
              >
                <FileText className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Resume
              </a>
            ) : (
              <span
                title="TODO: Add /public/resume.pdf and update data/profile.ts"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-4 font-mono text-[13px] font-medium text-muted"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Resume [TODO]
              </span>
            )}

            {email ? (
              <a
                href={`mailto:${email}`}
                className="group inline-flex h-10 items-center gap-2 rounded-md border border-border bg-bg px-4 font-mono text-[13px] font-medium text-text transition-colors duration-200 hover:border-accent"
              >
                <Mail
                  className="h-3.5 w-3.5 text-muted transition-colors duration-200 group-hover:text-accent"
                  aria-hidden="true"
                />
                Say hi
              </a>
            ) : null}
          </m.div>

          <m.p
            custom={0.28}
            initial="hidden"
            animate="visible"
            variants={fadeUpVariants}
            className="mt-6 inline-flex items-center gap-2 font-mono text-[12px] font-medium text-muted sm:text-[13px]"
          >
            <span
              className="inline-block h-2 w-2 rounded-full bg-accent"
              aria-hidden="true"
            />
            <span>{profile.status}</span>
          </m.p>
        </div>

        {/* Right column: Photo frame */}
        <PhotoFrame src={profile.photo.src} alt={profile.photo.alt} />
      </div>
    </section>
  );
}
