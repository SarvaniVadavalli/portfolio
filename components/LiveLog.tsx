"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { formatFullDateTime, relativeTime } from "@/lib/time";
import type { NormalizedEvent } from "@/lib/types";

interface SourceApiPayload {
  events?: NormalizedEvent[];
  syncedAt?: string;
  stale?: boolean;
}

interface LoadedFeed {
  events: NormalizedEvent[];
  staleSyncedAt: string | null;
}

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;
const MAX_VISIBLE_EVENTS = 6;
const ease = [0.2, 0.7, 0.2, 1] as const;

function describeAction(event: NormalizedEvent): string {
  if (event.source === "leetcode") {
    return event.difficulty ? `solved (${event.difficulty})` : "solved";
  }

  const repo = event.repo ?? "repo";
  if (event.type === "pr") {
    return `pr in ${repo}`;
  }
  if (event.type === "create") {
    return `created in ${repo}`;
  }
  return `pushed to ${repo}`;
}

async function loadMergedActivity(signal?: AbortSignal): Promise<LoadedFeed> {
  const [ghResult, lcResult] = await Promise.allSettled([
    fetch("/api/github", { signal }),
    fetch("/api/leetcode", { signal }),
  ]);

  const collected: NormalizedEvent[] = [];
  const staleTimestamps: string[] = [];

  const extractPayload = async (
    result: PromiseSettledResult<Response>
  ): Promise<void> => {
    if (result.status !== "fulfilled" || !result.value.ok) {
      return;
    }
    try {
      const data = (await result.value.json()) as SourceApiPayload;
      if (Array.isArray(data.events)) {
        for (const ev of data.events) {
          if (
            ev &&
            typeof ev.timestamp === "string" &&
            typeof ev.message === "string"
          ) {
            collected.push(ev);
          }
        }
      }
      if (data.stale && typeof data.syncedAt === "string") {
        staleTimestamps.push(data.syncedAt);
      }
    } catch {
      // Ignore malformed payload from an individual source
    }
  };

  await Promise.all([extractPayload(ghResult), extractPayload(lcResult)]);

  const events = collected
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
    .slice(0, MAX_VISIBLE_EVENTS);

  const staleSyncedAt =
    staleTimestamps.sort((a, b) => Date.parse(b) - Date.parse(a))[0] ?? null;

  return { events, staleSyncedAt };
}

export function LiveLog() {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [events, setEvents] = useState<NormalizedEvent[]>([]);
  const [staleSyncedAt, setStaleSyncedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const lastFetchedAtRef = useRef<number>(0);

  useEffect(() => {
    const controller = new AbortController();

    const refresh = (signal?: AbortSignal) => {
      loadMergedActivity(signal)
        .then((feed) => {
          if (signal?.aborted || controller.signal.aborted) {
            return;
          }
          setEvents(feed.events);
          setStaleSyncedAt(feed.staleSyncedAt);
          lastFetchedAtRef.current = Date.now();
          setLoading(false);
        })
        .catch(() => {
          if (!signal?.aborted && !controller.signal.aborted) {
            setLoading(false);
          }
        });
    };

    refresh(controller.signal);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        refresh();
      }
    }, REFRESH_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastFetchedAtRef.current >= REFRESH_INTERVAL_MS
      ) {
        refresh();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      controller.abort();
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <section
      id="activity"
      aria-labelledby="activity-heading"
      className="scroll-mt-20 pb-16 md:pb-24"
    >
      <m.h2
        id="activity-heading"
        initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.5, ease }}
        className="mb-4 font-mono text-[13px] font-medium text-accent sm:mb-5"
      >
        ~/activity
      </m.h2>

      <m.p
        initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.4, ease }}
        className="mb-4 font-mono text-[13px] font-medium text-muted"
      >
        <span className="text-accent">$</span> tail -f activity.log
      </m.p>

      {loading ? (
        <div
          aria-busy="true"
          aria-label="Loading recent activity"
          className="space-y-3 font-mono text-[13px] sm:space-y-2"
        >
          {Array.from({ length: MAX_VISIBLE_EVENTS }).map((_, idx) => (
            <div
              key={idx}
              className="flex h-6 items-center gap-3 opacity-45"
              aria-hidden="true"
            >
              <span className="h-2 w-2 rounded-full bg-border" />
              <span className="h-3 w-14 rounded-sm bg-surface" />
              <span className="h-3 w-16 rounded-sm bg-surface" />
              <span className="h-3 w-48 max-w-[55vw] rounded-sm bg-surface" />
            </div>
          ))}
        </div>
      ) : events.length === 0 ? (
        <p className="font-mono text-[13px] text-muted">no recent activity</p>
      ) : (
        <ul className="space-y-3 font-mono text-[12px] sm:space-y-2 sm:text-[13px]">
          {events.map((event, index) => {
            const isGithub = event.source === "github";
            const relTime = relativeTime(event.timestamp);
            const fullTime = formatFullDateTime(event.timestamp);
            const actionText = describeAction(event);
            const key = `${event.source}-${event.timestamp}-${event.message}-${index}`;

            const rowInner = (
              <>
                {/* Narrow screens (< 640px): metadata on line 1, quoted message wraps onto line 2 */}
                <div className="sm:hidden">
                  <div className="flex flex-wrap items-baseline gap-x-2.5">
                    <span
                      aria-hidden="true"
                      className={isGithub ? "text-accent" : "text-muted"}
                    >
                      ●
                    </span>
                    <time
                      dateTime={event.timestamp}
                      title={fullTime}
                      className="text-muted"
                    >
                      {relTime}
                    </time>
                    <span
                      className={`font-medium ${
                        isGithub ? "text-accent" : "text-muted"
                      }`}
                    >
                      {event.source}
                    </span>
                    <span className="text-text">{actionText}</span>
                  </div>
                  <p className="mt-0.5 break-words pl-4 text-muted transition-colors duration-200 group-hover:text-text group-focus-visible:text-text">
                    &ldquo;{event.message}&rdquo;
                  </p>
                </div>

                {/* Desktop (>= 640px): single aligned terminal row */}
                <div className="hidden sm:grid sm:grid-cols-[14px_68px_76px_210px_minmax(0,1fr)] sm:items-baseline sm:gap-x-3">
                  <span
                    aria-hidden="true"
                    className={isGithub ? "text-accent" : "text-muted"}
                  >
                    ●
                  </span>
                  <time
                    dateTime={event.timestamp}
                    title={fullTime}
                    className="truncate text-muted"
                  >
                    {relTime}
                  </time>
                  <span
                    className={`font-medium ${
                      isGithub ? "text-accent" : "text-muted"
                    }`}
                  >
                    {event.source}
                  </span>
                  <span className="truncate text-text">{actionText}</span>
                  <span className="truncate text-muted transition-colors duration-200 group-hover:text-text group-focus-visible:text-text">
                    &ldquo;{event.message}&rdquo;
                  </span>
                </div>
              </>
            );

            return (
              <m.li
                key={key}
                initial={
                  shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.3, delay: index * 0.055, ease }
                }
              >
                {event.url ? (
                  <a
                    href={event.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={fullTime}
                    className="group block rounded-sm py-0.5"
                  >
                    {rowInner}
                  </a>
                ) : (
                  <div title={fullTime} className="py-0.5">
                    {rowInner}
                  </div>
                )}
              </m.li>
            );
          })}
        </ul>
      )}

      {!loading && staleSyncedAt && (
        <p
          title={formatFullDateTime(staleSyncedAt)}
          className="mt-3 font-mono text-[12px] text-muted"
        >
          last synced {relativeTime(staleSyncedAt) || staleSyncedAt}
        </p>
      )}
    </section>
  );
}
