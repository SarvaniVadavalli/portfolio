"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = resolvedTheme === "dark";

  const handleToggle = () => {
    const nextTheme = isDark ? "light" : "dark";
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
      !prefersReducedMotion &&
      typeof document.startViewTransition === "function"
    ) {
      document.startViewTransition(() => {
        setTheme(nextTheme);
      });
      return;
    }

    setTheme(nextTheme);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={mounted ? `Switch to ${isDark ? "light" : "dark"} theme` : "Toggle theme"}
      title={mounted ? `Switch to ${isDark ? "light" : "dark"} theme` : "Toggle theme"}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-bg text-muted transition-colors duration-200 hover:border-accent hover:text-text sm:h-8 sm:w-8"
    >
      {mounted ? (
        <span className="relative h-4 w-4">
          <Sun
            className={`absolute inset-0 h-4 w-4 transition-all duration-300 motion-reduce:transition-none ${
              isDark
                ? "rotate-0 scale-100 opacity-100"
                : "-rotate-90 scale-75 opacity-0"
            }`}
            aria-hidden="true"
          />
          <Moon
            className={`absolute inset-0 h-4 w-4 transition-all duration-300 motion-reduce:transition-none ${
              isDark
                ? "rotate-90 scale-75 opacity-0"
                : "rotate-0 scale-100 opacity-100"
            }`}
            aria-hidden="true"
          />
        </span>
      ) : (
        <span className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
