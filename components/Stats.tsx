"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import type { GithubData } from "@/lib/github";
import type { LeetcodeData } from "@/lib/leetcode";
import { formatFullDateTime, relativeTime } from "@/lib/time";
import type { CalendarWeek, NormalizedEvent } from "@/lib/types";
import { Heatmap } from "./Heatmap";

const ease = [0.2, 0.7, 0.2, 1] as const;

function CountUpNumber({
  value,
  active,
  shouldReduceMotion,
  durationMs = 600,
}: {
  value: number;
  active: boolean;
  shouldReduceMotion: boolean;
  durationMs?: number;
}) {
  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion || !active || value <= 0) {
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedValue(Math.round(eased * value));

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, durationMs, shouldReduceMotion, value]);

  const displayed =
    shouldReduceMotion || value <= 0 ? value : active ? animatedValue : 0;

  return (
    <span className="relative inline-block tabular-nums">
      <span className="invisible select-none" aria-hidden="true">
        {value}
      </span>
      <span className="absolute inset-0">{displayed}</span>
    </span>
  );
}

function nextIsoDate(isoDate: string): string {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + 1);
  return dt.toISOString().slice(0, 10);
}

function computeLongestStreak(weeks: CalendarWeek[]): number {
  const days = weeks
    .flatMap((week) => week.days)
    .sort((a, b) => a.date.localeCompare(b.date));

  let longest = 0;
  let current = 0;
  let expectedNextDate = "";

  for (const day of days) {
    if (day.count > 0) {
      if (current > 0 && day.date === expectedNextDate) {
        current += 1;
      } else {
        current = 1;
      }
      if (current > longest) {
        longest = current;
      }
      expectedNextDate = nextIsoDate(day.date);
    } else {
      current = 0;
      expectedNextDate = "";
    }
  }

  return longest;
}

interface ActiveRepoRow {
  repo: string;
  action: "pushed" | "created";
  timestamp: string;
  url?: string;
}

function extractRecentRepos(events: NormalizedEvent[]): ActiveRepoRow[] {
  const filtered = events
    .filter((ev) => ev.type === "push" || ev.type === "create")
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));

  const seen = new Set<string>();
  const rows: ActiveRepoRow[] = [];

  for (const ev of filtered) {
    const repo = ev.repo?.trim();
    if (!repo) continue;

    const key = repo.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const repoUrl = ev.url
      ? ev.url.replace(/\/commit\/[0-9a-f]+$/i, "")
      : undefined;

    rows.push({
      repo,
      action: ev.type === "create" ? "created" : "pushed",
      timestamp: ev.timestamp,
      url: repoUrl,
    });

    if (rows.length >= 4) {
      break;
    }
  }

  return rows;
}

function isValidLeetcodeData(val: unknown): val is LeetcodeData {
  if (!val || typeof val !== "object") return false;
  const obj = val as Partial<LeetcodeData>;
  return Boolean(
    obj.solved &&
      typeof obj.solved.total === "number" &&
      obj.calendar &&
      Array.isArray(obj.calendar.weeks) &&
      obj.streak &&
      typeof obj.streak.current === "number"
  );
}

function isValidGithubData(val: unknown): val is GithubData {
  if (!val || typeof val !== "object") return false;
  const obj = val as Partial<GithubData>;
  return Boolean(
    Array.isArray(obj.events) &&
      obj.streak &&
      typeof obj.streak.current === "number"
  );
}

async function fetchJsonSafely<T>(
  url: string,
  validator: (v: unknown) => v is T,
  signal: AbortSignal
): Promise<T | null> {
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const json: unknown = await res.json();
    return validator(json) ? json : null;
  } catch {
    return null;
  }
}

export function Stats() {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const lcBlockRef = useRef<HTMLDivElement>(null);
  const ghBlockRef = useRef<HTMLDivElement>(null);

  const lcInView = useInView(lcBlockRef, { once: true, amount: 0.25 });
  const ghInView = useInView(ghBlockRef, { once: true, amount: 0.25 });

  const [leetcode, setLeetcode] = useState<LeetcodeData | null>(null);
  const [github, setGithub] = useState<GithubData | null>(null);
  const [lcLoading, setLcLoading] = useState(true);
  const [ghLoading, setGhLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    fetchJsonSafely("/api/leetcode", isValidLeetcodeData, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setLeetcode(data);
          setLcLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLcLoading(false);
        }
      });

    fetchJsonSafely("/api/github", isValidGithubData, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setGithub(data);
          setGhLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setGhLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  const longestLeetcodeStreak = useMemo(
    () => (leetcode ? computeLongestStreak(leetcode.calendar.weeks) : 0),
    [leetcode]
  );

  const recentRepos = useMemo(
    () => (github ? extractRecentRepos(github.events) : []),
    [github]
  );

  const difficultySum = leetcode
    ? Math.max(
        1,
        leetcode.solved.easy + leetcode.solved.medium + leetcode.solved.hard
      )
    : 1;
  const easyPct = leetcode ? (leetcode.solved.easy / difficultySum) * 100 : 0;
  const mediumPct = leetcode
    ? (leetcode.solved.medium / difficultySum) * 100
    : 0;
  const hardPct = leetcode ? (leetcode.solved.hard / difficultySum) * 100 : 0;

  return (
    <section
      id="stats"
      aria-labelledby="stats-heading"
      className="scroll-mt-20 pb-16 md:pb-24"
    >
      <m.h2
        id="stats-heading"
        initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.5, ease }}
        className="mb-8 font-mono text-[13px] font-medium text-accent sm:mb-10"
      >
        ~/stats
      </m.h2>

      <div className="space-y-12 sm:space-y-14">
        {/* LEETCODE BLOCK */}
        <div ref={lcBlockRef}>
          <p className="mb-4 font-mono text-[13px] font-medium text-muted">
            <span className="text-accent">$</span> leetcode --stats
          </p>

          {lcLoading ? (
            <div
              aria-busy="true"
              aria-label="Loading LeetCode stats"
              className="animate-pulse motion-reduce:animate-none"
            >
              {/* Same 52-column x 7-row grid + month row geometry as Heatmap */}
              <div className="overflow-hidden pb-1">
                <div className="w-full min-w-max sm:min-w-0">
                  <div className="grid w-full grid-cols-[repeat(52,minmax(11px,1fr))] gap-[3px]">
                    {Array.from({ length: 52 }).map((_, colIdx) => (
                      <div key={colIdx} className="grid grid-rows-7 gap-[3px]">
                        {Array.from({ length: 7 }).map((__, rowIdx) => (
                          <span
                            key={rowIdx}
                            className="aspect-square w-full rounded-[2px] bg-surface"
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 h-3 w-full" aria-hidden="true" />
                </div>
              </div>

              <div className="mt-2.5 flex min-h-[18px] items-center justify-between gap-4">
                <span className="h-3.5 w-44 rounded-sm bg-surface" />
                <span className="h-3.5 w-24 rounded-sm bg-surface" />
              </div>

              <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="block h-[33px] w-28 rounded-sm bg-surface sm:h-[39px]" />
                  <span className="mt-2.5 block h-[6px] w-full max-w-[260px] rounded-full bg-surface" />
                  <span className="mt-2 block h-[18px] w-52 rounded-sm bg-surface" />
                </div>
                <div className="flex flex-wrap gap-x-7 gap-y-2">
                  <span className="h-[19px] w-36 rounded-sm bg-surface" />
                  <span className="h-[19px] w-36 rounded-sm bg-surface" />
                </div>
              </div>
            </div>
          ) : !leetcode ? (
            <p className="font-mono text-[13px] text-muted">
              stats unavailable
            </p>
          ) : (
            <>
              <Heatmap
                weeks={leetcode.calendar.weeks}
                totalSubmissions={leetcode.calendar.total}
                ariaLabel={`LeetCode submission heatmap: ${leetcode.calendar.total} submissions in the last year`}
              />

              <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                {/* Large solved count + proportional 6px segmented bar + labels */}
                <div>
                  <p className="font-mono text-[22px] font-semibold tracking-tight text-text sm:text-[26px]">
                    <CountUpNumber
                      value={leetcode.solved.total}
                      active={lcInView}
                      shouldReduceMotion={shouldReduceMotion}
                    />{" "}
                    <span className="text-[14px] font-medium text-muted sm:text-[15px]">
                      solved
                    </span>
                  </p>

                  <div
                    aria-hidden="true"
                    className="mt-2.5 flex h-[6px] w-full max-w-[260px] overflow-hidden rounded-full bg-surface"
                  >
                    <span
                      style={{
                        width: `${easyPct}%`,
                        backgroundColor: "var(--heat-2)",
                      }}
                      className="h-full"
                    />
                    <span
                      style={{
                        width: `${mediumPct}%`,
                        backgroundColor: "var(--heat-3)",
                      }}
                      className="h-full"
                    />
                    <span
                      style={{
                        width: `${hardPct}%`,
                        backgroundColor: "var(--heat-4)",
                      }}
                      className="h-full"
                    />
                  </div>

                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[12px] text-muted">
                    <span>
                      easy{" "}
                      <span className="font-medium text-text">
                        <CountUpNumber
                          value={leetcode.solved.easy}
                          active={lcInView}
                          shouldReduceMotion={shouldReduceMotion}
                        />
                      </span>
                    </span>
                    <span>
                      medium{" "}
                      <span className="font-medium text-text">
                        <CountUpNumber
                          value={leetcode.solved.medium}
                          active={lcInView}
                          shouldReduceMotion={shouldReduceMotion}
                        />
                      </span>
                    </span>
                    <span>
                      hard{" "}
                      <span className="font-medium text-text">
                        <CountUpNumber
                          value={leetcode.solved.hard}
                          active={lcInView}
                          shouldReduceMotion={shouldReduceMotion}
                        />
                      </span>
                    </span>
                  </p>
                </div>

                {/* Longest streak & last year submissions */}
                <div className="flex flex-wrap items-baseline gap-x-7 gap-y-2 font-mono text-[13px]">
                  <span>
                    <span className="text-muted">longest streak </span>
                    <span className="font-medium text-text">
                      <CountUpNumber
                        value={longestLeetcodeStreak}
                        active={lcInView}
                        shouldReduceMotion={shouldReduceMotion}
                      />{" "}
                      {longestLeetcodeStreak === 1 ? "day" : "days"}
                    </span>
                  </span>

                  <span>
                    <span className="text-muted">last year </span>
                    <span className="font-medium text-text">
                      <CountUpNumber
                        value={leetcode.calendar.total}
                        active={lcInView}
                        shouldReduceMotion={shouldReduceMotion}
                      />{" "}
                      {leetcode.calendar.total === 1
                        ? "submission"
                        : "submissions"}
                    </span>
                  </span>
                </div>
              </div>

              {leetcode.stale && leetcode.syncedAt && (
                <p
                  title={formatFullDateTime(leetcode.syncedAt)}
                  className="mt-3 font-mono text-[12px] text-muted"
                >
                  last synced{" "}
                  {relativeTime(leetcode.syncedAt) || leetcode.syncedAt}
                </p>
              )}
            </>
          )}
        </div>

        {/* GITHUB BLOCK */}
        <div ref={ghBlockRef}>
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4">
            <p className="font-mono text-[13px] font-medium text-muted">
              <span className="text-accent">$</span> git log --recent
            </p>

            {!ghLoading && github && (
              <p className="font-mono text-[13px] text-muted">
                streak{" "}
                <span className="font-medium text-text">
                  <CountUpNumber
                    value={github.streak.current}
                    active={ghInView}
                    shouldReduceMotion={shouldReduceMotion}
                  />{" "}
                  {github.streak.current === 1 ? "day" : "days"}
                </span>
              </p>
            )}
          </div>

          <div className="min-h-[104px]">
            {ghLoading ? (
              <div
                aria-busy="true"
                aria-label="Loading GitHub stats"
                className="space-y-2 animate-pulse motion-reduce:animate-none"
              >
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="flex h-5 items-center gap-6">
                    <span className="h-3.5 w-36 rounded-sm bg-surface" />
                    <span className="h-3.5 w-16 rounded-sm bg-surface" />
                    <span className="h-3.5 w-16 rounded-sm bg-surface" />
                  </div>
                ))}
              </div>
            ) : !github ? (
              <p className="font-mono text-[13px] text-muted">
                stats unavailable
              </p>
            ) : recentRepos.length === 0 ? (
              <p className="font-mono text-[13px] text-muted">
                no recent repository pushes
              </p>
            ) : (
              <ul className="space-y-2 font-mono text-[12px] sm:text-[13px]">
                {recentRepos.map((item) => {
                  const relTime = relativeTime(item.timestamp);
                  const fullTime = formatFullDateTime(item.timestamp);

                  return (
                    <li
                      key={item.repo}
                      className="grid grid-cols-[minmax(0,1fr)_68px_68px] items-baseline gap-3 sm:max-w-[520px] sm:grid-cols-[240px_84px_84px]"
                    >
                      {item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative w-fit max-w-full truncate font-medium text-text transition-colors duration-200 hover:text-accent focus-visible:text-accent after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-200 after:content-[''] hover:after:scale-x-100 focus-visible:after:scale-x-100 motion-reduce:after:transition-none"
                        >
                          {item.repo}
                        </a>
                      ) : (
                        <span className="truncate font-medium text-text">
                          {item.repo}
                        </span>
                      )}

                      <span className="text-accent">{item.action}</span>

                      <time
                        dateTime={item.timestamp}
                        title={fullTime}
                        className="text-right text-muted sm:text-left"
                      >
                        {relTime}
                      </time>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {!ghLoading && github?.stale && github.syncedAt && (
            <p
              title={formatFullDateTime(github.syncedAt)}
              className="mt-2.5 font-mono text-[12px] text-muted"
            >
              last synced {relativeTime(github.syncedAt) || github.syncedAt}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
