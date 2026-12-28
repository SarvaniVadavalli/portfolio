"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Command } from "cmdk";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import {
  ArrowUpRight,
  Check,
  Copy,
  CornerDownLeft,
  FolderGit2,
  Hash,
  Moon,
  Sun,
  Terminal,
} from "lucide-react";
import { useTheme } from "next-themes";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";

const ease = [0.2, 0.7, 0.2, 1] as const;

type FunView = "hire" | "help" | "whoami" | null;

const SECTION_ITEMS = [
  { id: "whoami", label: "Hero", keywords: ["whoami", "top", "about"] },
  { id: "projects", label: "Projects", keywords: ["work", "timeline"] },
  { id: "stack", label: "Stack", keywords: ["skills", "tech"] },
  { id: "stats", label: "Stats", keywords: ["leetcode", "github", "heatmap"] },
  {
    id: "achievements",
    label: "Achievements",
    keywords: ["certifications", "awards"],
  },
  { id: "contact", label: "Contact", keywords: ["email", "links"] },
];

const HELP_LINES = [
  { key: "Ctrl/Cmd + K", desc: "open or close palette" },
  { key: "Esc", desc: "back or close" },
  { key: "↑ / ↓ + Enter", desc: "navigate & run command" },
  { key: "sudo hire sarvani", desc: "grant permission & jump to contact" },
  { key: "whoami", desc: "show bio summary" },
] as const;

function isUsableUrl(val?: string): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  return trimmed.length > 0 && !trimmed.toUpperCase().includes("TODO");
}

export function CommandPalette() {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [funView, setFunView] = useState<FunView>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const hireTimerRef = useRef<number | null>(null);

  const clearHireTimer = useCallback(() => {
    if (hireTimerRef.current !== null) {
      window.clearTimeout(hireTimerRef.current);
      hireTimerRef.current = null;
    }
  }, []);

  const closePalette = useCallback(() => {
    clearHireTimer();
    setFunView(null);
    setOpen(false);
  }, [clearHireTimer]);

  const openPalette = useCallback(() => {
    clearHireTimer();
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setFunView(null);
    setOpen(true);
  }, [clearHireTimer]);

  const returnToList = useCallback(() => {
    clearHireTimer();
    setFunView(null);
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, [clearHireTimer]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) {
          closePalette();
        } else {
          openPalette();
        }
      } else if (event.key === "Escape" && open) {
        event.preventDefault();
        if (funView !== null) {
          returnToList();
        } else {
          closePalette();
        }
      }
    };

    const handleOpenEvent = () => {
      openPalette();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("open-command-palette", handleOpenEvent);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("open-command-palette", handleOpenEvent);
    };
  }, [closePalette, funView, open, openPalette, returnToList]);

  useEffect(() => {
    if (open) {
      const id = window.requestAnimationFrame(() => {
        if (funView === null) {
          inputRef.current?.focus();
        } else {
          backButtonRef.current?.focus();
        }
      });
      return () => window.cancelAnimationFrame(id);
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [funView, open]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      clearHireTimer();
    };
  }, [clearHireTimer]);

  const scrollToId = useCallback(
    (id: string) => {
      closePalette();
      window.requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({
            behavior: shouldReduceMotion ? "auto" : "smooth",
            block: "start",
          });
        }
      });
    },
    [closePalette, shouldReduceMotion]
  );

  const openExternal = (url: string) => {
    closePalette();
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const toggleTheme = () => {
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark";
    if (
      !shouldReduceMotion &&
      typeof document.startViewTransition === "function"
    ) {
      document.startViewTransition(() => {
        setTheme(nextTheme);
      });
    } else {
      setTheme(nextTheme);
    }
    closePalette();
  };

  const handleCopyEmail = async () => {
    const email = profile.links.email.trim();
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Ignore clipboard permission errors silently
    }

    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
      closePalette();
    }, 800);
  };

  const handleSudoHire = () => {
    if (shouldReduceMotion) {
      scrollToId("contact");
      return;
    }

    clearHireTimer();
    setFunView("hire");
    hireTimerRef.current = window.setTimeout(() => {
      hireTimerRef.current = null;
      scrollToId("contact");
    }, 800);
  };

  const externalLinks = [
    { label: "Resume", href: profile.links.resume },
    { label: "GitHub", href: profile.links.github },
    { label: "LinkedIn", href: profile.links.linkedin },
    { label: "LeetCode", href: profile.links.leetcode },
  ].filter((item) => isUsableUrl(item.href));

  const email = isUsableUrl(profile.links.email) ? profile.links.email : null;
  const isDark = resolvedTheme === "dark";

  return (
    <AnimatePresence>
      {open && (
        <m.div
          key="cmdk-backdrop"
          initial={{ opacity: shouldReduceMotion ? 1 : 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: shouldReduceMotion ? 1 : 0 }}
          transition={
            shouldReduceMotion ? { duration: 0 } : { duration: 0.15, ease }
          }
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closePalette();
            }
          }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[14vh] sm:pt-[18vh]"
        >
          <m.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={
              shouldReduceMotion
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.98 }
            }
            animate={{ opacity: 1, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.98 }
            }
            transition={
              shouldReduceMotion ? { duration: 0 } : { duration: 0.15, ease }
            }
            onKeyDown={(e) => {
              if (e.key === "Tab") {
                e.preventDefault();
                if (funView === null) {
                  inputRef.current?.focus();
                } else {
                  backButtonRef.current?.focus();
                }
              }
            }}
            className="w-full max-w-[540px] overflow-hidden rounded-lg border border-border bg-surface font-mono text-text focus-within:border-accent focus-within:ring-2 focus-within:ring-accent"
          >
            {funView === null ? (
              <Command label="Command palette" loop>
                <Command.Input
                  ref={inputRef}
                  placeholder="Type a command or search..."
                  className="h-11 w-full border-b border-border bg-transparent px-3.5 font-mono text-[13px] text-text placeholder:text-muted focus:outline-none focus-visible:outline-none"
                />

                <Command.List className="max-h-[60vh] overflow-y-auto p-2">
                  <Command.Empty className="px-3 py-6 text-center font-mono text-[13px] text-muted">
                    no results
                  </Command.Empty>

                  <Command.Group
                    heading="Go to"
                    className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted"
                  >
                    {SECTION_ITEMS.map((section) => (
                      <Command.Item
                        key={section.id}
                        value={`Go to ${section.label}`}
                        keywords={section.keywords}
                        onSelect={() => scrollToId(section.id)}
                        className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-[13px] text-text transition-colors data-[selected=true]:bg-accent-soft data-[selected=true]:text-accent"
                      >
                        <span className="flex items-center gap-2.5">
                          <Hash className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                          <span>{section.label}</span>
                        </span>
                        <span className="text-[11px] text-muted">#{section.id}</span>
                      </Command.Item>
                    ))}
                  </Command.Group>

                  {externalLinks.length > 0 && (
                    <Command.Group
                      heading="Open"
                      className="mt-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted"
                    >
                      {externalLinks.map((item) => (
                        <Command.Item
                          key={item.label}
                          value={`Open ${item.label}`}
                          keywords={["link", "external", item.label.toLowerCase()]}
                          onSelect={() => openExternal(item.href)}
                          className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-[13px] text-text transition-colors data-[selected=true]:bg-accent-soft data-[selected=true]:text-accent"
                        >
                          <span>{item.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                        </Command.Item>
                      ))}
                    </Command.Group>
                  )}

                  <Command.Group
                    heading="Actions"
                    className="mt-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted"
                  >
                    <Command.Item
                      value="Toggle theme"
                      keywords={["dark", "light", "mode", "appearance"]}
                      onSelect={toggleTheme}
                      className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-[13px] text-text transition-colors data-[selected=true]:bg-accent-soft data-[selected=true]:text-accent"
                    >
                      <span className="flex items-center gap-2.5">
                        {isDark ? (
                          <Sun className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                        ) : (
                          <Moon className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                        )}
                        <span>Toggle theme</span>
                      </span>
                      <span className="text-[11px] text-muted">
                        {isDark ? "light" : "dark"}
                      </span>
                    </Command.Item>

                    {email && (
                      <Command.Item
                        value="Copy email"
                        keywords={["mail", "contact", "clipboard"]}
                        onSelect={() => {
                          void handleCopyEmail();
                        }}
                        className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-[13px] text-text transition-colors data-[selected=true]:bg-accent-soft data-[selected=true]:text-accent"
                      >
                        <span className="flex items-center gap-2.5">
                          {copied ? (
                            <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                          )}
                          <span>{copied ? "copied" : "Copy email"}</span>
                        </span>
                        <span className="text-[11px] text-muted">
                          {copied ? "copied" : email}
                        </span>
                      </Command.Item>
                    )}
                  </Command.Group>

                  <Command.Group
                    heading="Projects"
                    className="mt-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted"
                  >
                    {projects.map((project) => (
                      <Command.Item
                        key={project.id}
                        value={`Project ${project.title}`}
                        keywords={project.stack}
                        onSelect={() => scrollToId(`project-${project.id}`)}
                        className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-[13px] text-text transition-colors data-[selected=true]:bg-accent-soft data-[selected=true]:text-accent"
                      >
                        <span className="flex items-center gap-2.5">
                          <FolderGit2 className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                          <span>{project.title}</span>
                        </span>
                        <CornerDownLeft className="h-3 w-3 opacity-60" aria-hidden="true" />
                      </Command.Item>
                    ))}
                  </Command.Group>

                  <Command.Group
                    heading="Fun"
                    className="mt-1 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted"
                  >
                    <Command.Item
                      value="sudo hire sarvani"
                      keywords={["hire", "sudo", "contact", "fun"]}
                      onSelect={handleSudoHire}
                      className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-[13px] text-text transition-colors data-[selected=true]:bg-accent-soft data-[selected=true]:text-accent"
                    >
                      <span className="flex items-center gap-2.5">
                        <Terminal className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                        <span>sudo hire sarvani</span>
                      </span>
                      <CornerDownLeft className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </Command.Item>

                    <Command.Item
                      value="help"
                      keywords={["commands", "shortcuts", "keys", "fun"]}
                      onSelect={() => setFunView("help")}
                      className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-[13px] text-text transition-colors data-[selected=true]:bg-accent-soft data-[selected=true]:text-accent"
                    >
                      <span className="flex items-center gap-2.5">
                        <Terminal className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                        <span>help</span>
                      </span>
                      <CornerDownLeft className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </Command.Item>

                    <Command.Item
                      value="whoami"
                      keywords={["sarvani", "about", "bio", "fun"]}
                      onSelect={() => setFunView("whoami")}
                      className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-[13px] text-text transition-colors data-[selected=true]:bg-accent-soft data-[selected=true]:text-accent"
                    >
                      <span className="flex items-center gap-2.5">
                        <Terminal className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                        <span>whoami</span>
                      </span>
                      <CornerDownLeft className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </Command.Item>
                  </Command.Group>
                </Command.List>
              </Command>
            ) : (
              <m.div
                key={funView}
                initial={{ opacity: shouldReduceMotion ? 1 : 0 }}
                animate={{ opacity: 1 }}
                transition={
                  shouldReduceMotion ? { duration: 0 } : { duration: 0.15, ease }
                }
                className="p-3.5 font-mono text-[13px]"
              >
                <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
                  <button
                    ref={backButtonRef}
                    type="button"
                    onClick={returnToList}
                    className="cursor-pointer rounded-sm px-1.5 py-0.5 text-[12px] text-muted transition-colors hover:bg-accent-soft hover:text-accent focus-visible:bg-accent-soft focus-visible:text-accent"
                  >
                    ← back
                  </button>
                  <span className="text-[11px] text-muted">esc to go back</span>
                </div>

                {funView === "hire" && (
                  <p className="py-2 text-accent">permission granted</p>
                )}

                {funView === "help" && (
                  <ul className="space-y-1.5 py-1">
                    {HELP_LINES.map((line) => (
                      <li
                        key={line.key}
                        className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5"
                      >
                        <span className="text-accent">{line.key}</span>
                        <span className="text-[12px] text-muted">
                          {line.desc}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {funView === "whoami" && (
                  <div className="space-y-1 py-2">
                    <p className="text-text">sarvani vadavalli</p>
                    <p className="text-muted">
                      b.tech cse · building full-stack and ML projects
                    </p>
                  </div>
                )}
              </m.div>
            )}
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
