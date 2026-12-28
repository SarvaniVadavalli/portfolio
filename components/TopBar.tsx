"use client";

import { profile } from "@/data/profile";
import { ThemeToggle } from "./ThemeToggle";

const navLinks = [
  { label: "projects", href: "#projects" },
  { label: "stack", href: "#stack" },
  { label: "stats", href: "#stats" },
  { label: "achievements", href: "#achievements" },
  { label: "contact", href: "#contact" },
];

export function TopBar() {
  const handleOpenPalette = () => {
    window.dispatchEvent(new CustomEvent("open-command-palette"));
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-[960px] items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href="#whoami"
          className="font-mono text-[14px] font-semibold tracking-tight text-text transition-colors duration-200 hover:text-accent"
        >
          {profile.shortName}
        </a>

        <div className="flex items-center gap-3 sm:gap-5">
          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="relative font-mono text-[13px] font-medium text-text/85 transition-colors duration-200 hover:text-accent focus-visible:text-accent after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-200 after:content-[''] hover:after:scale-x-100 focus-visible:after:scale-x-100 motion-reduce:after:transition-none"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={handleOpenPalette}
            aria-label="Open command palette"
            title="Open command palette (Ctrl/Cmd + K)"
            className="inline-flex h-10 w-10 items-center justify-center gap-1.5 rounded-md border border-border bg-bg font-mono text-[12px] font-medium text-text transition-colors duration-200 hover:border-accent hover:text-accent sm:h-8 sm:w-8"
          >
            <span aria-hidden="true">⌘K</span>
          </button>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
