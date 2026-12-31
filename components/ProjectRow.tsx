"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { ArrowUpRight } from "lucide-react";
import { projects, type ProjectItem } from "@/data/projects";
import { ProjectOutput } from "./ProjectOutput";

const ease = [0.2, 0.7, 0.2, 1] as const;

function isUsableUrl(url: string): boolean {
  const trimmed = url.trim();
  return trimmed.length > 0 && !trimmed.toUpperCase().includes("TODO");
}

export function ProjectRow({
  project,
  isLast,
}: {
  project: ProjectItem;
  isLast: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const pointerDownRef = useRef(false);
  const pointerTypeRef = useRef<string>("mouse");

  const panelId = `project-output-${project.id}`;
  const hasRepo = isUsableUrl(project.repo);
  const hasLive = isUsableUrl(project.live);

  const handleTouchToggle = () => {
    if (
      pointerTypeRef.current === "touch" ||
      pointerTypeRef.current === "pen"
    ) {
      setIsOpen((prev) => !prev);
    }
    pointerDownRef.current = false;
  };

  return (
    <m.article
      id={`project-${project.id}`}
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.5, ease }}
      onPointerDown={(e) => {
        pointerDownRef.current = true;
        pointerTypeRef.current = e.pointerType;
      }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") {
          setIsOpen(true);
        }
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") {
          setIsOpen(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Tab") {
          pointerDownRef.current = false;
        } else if (e.key === "Escape" && isOpen) {
          setIsOpen(false);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsOpen(false);
          pointerDownRef.current = false;
        }
      }}
      className="group relative grid grid-cols-[20px_1fr] gap-x-4 sm:grid-cols-[88px_20px_1fr] sm:gap-x-5"
    >
      {/* Desktop year rail */}
      <div className="hidden pt-1 font-mono text-[13px] font-medium text-muted sm:block">
        {project.year}
      </div>

      {/* Vertical 1px timeline line + node */}
      <div className="relative flex justify-center" aria-hidden="true">
        {!isLast ? (
          <span className="absolute bottom-0 top-3 w-px bg-border" />
        ) : (
          <span className="absolute top-3 h-8 w-px bg-border" />
        )}
        <span className="relative z-10 mt-2 flex h-2.5 w-2.5 items-center justify-center rounded-full border border-border bg-bg">
          <m.span
            initial={
              shouldReduceMotion
                ? { scale: 1, opacity: 1 }
                : { scale: 0, opacity: 0 }
            }
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.4, delay: 0.1, ease }
            }
            className="h-full w-full rounded-full bg-accent"
          />
        </span>
      </div>

      {/* Row body */}
      <div className={isLast ? "pb-2" : "pb-10 sm:pb-12"}>
        {/* Mobile year */}
        <p className="mb-1 font-mono text-[12px] font-medium text-muted sm:hidden">
          {project.year}
        </p>

        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="font-display text-[19px] font-semibold tracking-[-0.02em] text-text sm:text-[21px]">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onFocus={() => {
                if (!pointerDownRef.current) {
                  setIsOpen(true);
                }
              }}
              onClick={() => {
                if (pointerTypeRef.current === "mouse") {
                  pointerDownRef.current = false;
                  return;
                }
                setIsOpen((prev) => !prev);
                pointerDownRef.current = false;
              }}
              className="cursor-pointer rounded-sm text-left transition-colors duration-200 group-hover:text-accent focus-visible:text-accent"
            >
              {project.title}
            </button>
          </h3>

          {(hasRepo || hasLive) && (
            <div className="flex items-center gap-4">
              {hasRepo && (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative inline-flex items-center gap-0.5 font-mono text-[13px] font-medium text-muted transition-colors duration-200 hover:text-text focus-visible:text-text after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-200 after:content-[''] hover:after:scale-x-100 focus-visible:after:scale-x-100 motion-reduce:after:transition-none"
                >
                  repo
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}

              {hasLive && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative inline-flex items-center gap-0.5 font-mono text-[13px] font-medium text-muted transition-colors duration-200 hover:text-text focus-visible:text-text after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-200 after:content-[''] hover:after:scale-x-100 focus-visible:after:scale-x-100 motion-reduce:after:transition-none"
                >
                  live
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>

        <div onClick={handleTouchToggle} className="cursor-pointer">
          <p className="mt-2 line-clamp-2 max-w-[60ch] font-mono text-[14px] font-normal leading-[1.7] text-muted sm:text-[15px]">
            {project.description}
          </p>

          <p className="mt-2.5 font-mono text-[12px] font-medium text-muted sm:text-[13px]">
            {project.stack.join(" · ")}
          </p>
        </div>

        {isOpen && (
          <ProjectOutput
            id={panelId}
            filename={project.filename}
            output={project.output}
          />
        )}
      </div>
    </m.article>
  );
}

export function Projects() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scroll-mt-20 pb-16 md:pb-24"
    >
      <m.h2
        id="projects-heading"
        initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.5, ease }}
        className="mb-8 font-mono text-[13px] font-medium text-accent sm:mb-10"
      >
        ~/projects
      </m.h2>

      <div>
        {projects.map((project, index) => (
          <ProjectRow
            key={project.id}
            project={project}
            isLast={index === projects.length - 1}
          />
        ))}
      </div>
    </section>
  );
}
