"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import type { CalendarDay, CalendarWeek } from "@/lib/types";

export type HeatmapLevel = 0 | 1 | 2 | 3 | 4;

/**
 * Maps a daily submission/contribution count to a 5-step heatmap level (0..4).
 * Thresholds: 0 -> 0, 1 -> 1, 2-3 -> 2, 4-5 -> 3, 6+ -> 4.
 */
export function getLevel(count: number): HeatmapLevel {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

const LEVEL_STYLES: Record<HeatmapLevel, string> = {
  0: "var(--heat-0)",
  1: "var(--heat-1)",
  2: "var(--heat-2)",
  3: "var(--heat-3)",
  4: "var(--heat-4)",
};

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function formatShortDate(isoDate: string): string {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  if (!Number.isFinite(dt.getTime())) {
    return isoDate;
  }
  return SHORT_DATE_FORMATTER.format(dt);
}

function formatCellReadout(day: CalendarDay): string {
  const noun = day.count === 1 ? "submission" : "submissions";
  return `${formatShortDate(day.date)} · ${day.count} ${noun}`;
}

interface MonthLabel {
  colIndex: number;
  label: string;
}

function computeMonthLabels(weeks: CalendarWeek[]): MonthLabel[] {
  const raw: { colIndex: number; month: number }[] = [];
  let prevMonth = -1;

  weeks.forEach((week, colIndex) => {
    const firstOfMonthDay = week.days.find((d) => d.date.endsWith("-01"));
    const refDate = firstOfMonthDay?.date ?? week.days[0]?.date;
    if (!refDate) return;

    const month = Number(refDate.slice(5, 7)) - 1;
    if (!Number.isFinite(month) || month < 0 || month > 11) return;

    if (colIndex === 0) {
      raw.push({ colIndex, month });
      prevMonth = month;
    } else if (month !== prevMonth) {
      raw.push({ colIndex, month });
      prevMonth = month;
    }
  });

  // Prevent left-edge overlap if column 0 and column 1/2 have different months
  const filtered = raw.filter((item, idx) => {
    if (idx === 0 && raw.length > 1 && raw[1].colIndex - item.colIndex < 3) {
      return false;
    }
    return true;
  });

  return filtered.map((item) => ({
    colIndex: item.colIndex,
    label: MONTH_NAMES[item.month],
  }));
}

function scrollCellHorizontally(
  container: HTMLElement | null,
  cell: HTMLElement | null
) {
  if (!container || !cell || container.scrollWidth <= container.clientWidth) {
    return;
  }
  const cRect = container.getBoundingClientRect();
  const cellRect = cell.getBoundingClientRect();
  const pad = 8;

  if (cellRect.left < cRect.left) {
    container.scrollLeft -= cRect.left - cellRect.left + pad;
  } else if (cellRect.right > cRect.right) {
    container.scrollLeft += cellRect.right - cRect.right + pad;
  }
}

interface HeatmapProps {
  weeks: CalendarWeek[];
  totalSubmissions: number;
  ariaLabel?: string;
}

export function Heatmap({
  weeks,
  totalSubmissions,
  ariaLabel = "LeetCode submissions in the last year",
}: HeatmapProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const wrapperRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const inView = useInView(wrapperRef, { once: true, amount: 0.25 });

  const [activeDay, setActiveDay] = useState<CalendarDay | null>(null);
  const [rovingIndex, setRovingIndex] = useState<number | null>(null);

  const visibleWeeks = useMemo(() => weeks.slice(0, 52), [weeks]);

  const { flatIndexMap, totalCells } = useMemo(() => {
    const map = new Map<string, number>();
    let idx = 0;
    visibleWeeks.forEach((week, colIdx) => {
      week.days.forEach((day, rowIdx) => {
        if (day) {
          map.set(`${colIdx}-${rowIdx}`, idx);
          idx += 1;
        }
      });
    });
    return { flatIndexMap: map, totalCells: idx };
  }, [visibleWeeks]);

  const lastCellIndex = Math.max(0, totalCells - 1);
  const activeTabIndex =
    rovingIndex !== null && rovingIndex >= 0 && rovingIndex <= lastCellIndex
      ? rovingIndex
      : lastCellIndex;

  useEffect(() => {
    const el = scrollRef.current;
    if (el && el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [weeks]);

  const monthLabels = useMemo(
    () => computeMonthLabels(visibleWeeks),
    [visibleWeeks]
  );
  const totalCols = Math.max(1, visibleWeeks.length - 1);

  const defaultReadout = `last year · ${totalSubmissions} ${
    totalSubmissions === 1 ? "submission" : "submissions"
  }`;

  const moveFocusTo = (nextFlatIdx: number) => {
    const clamped = Math.max(0, Math.min(lastCellIndex, nextFlatIdx));
    setRovingIndex(clamped);
    const targetCell = cellRefs.current[clamped] ?? null;
    if (targetCell) {
      targetCell.focus({ preventScroll: true });
      scrollCellHorizontally(scrollRef.current, targetCell);
    }
  };

  const handleCellKeyDown = (
    event: KeyboardEvent<HTMLSpanElement>,
    colIdx: number,
    rowIdx: number,
    flatIdx: number
  ) => {
    let nextIdx: number | null = null;

    if (event.key === "ArrowLeft") {
      nextIdx = Math.max(0, flatIdx - 1);
    } else if (event.key === "ArrowRight") {
      nextIdx = Math.min(lastCellIndex, flatIdx + 1);
    } else if (event.key === "ArrowUp") {
      const candidate = flatIndexMap.get(`${colIdx}-${rowIdx - 1}`);
      nextIdx = candidate ?? flatIdx;
    } else if (event.key === "ArrowDown") {
      const candidate = flatIndexMap.get(`${colIdx}-${rowIdx + 1}`);
      nextIdx = candidate ?? flatIdx;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = lastCellIndex;
    }

    if (nextIdx !== null) {
      event.preventDefault();
      moveFocusTo(nextIdx);
    }
  };

  return (
    <div ref={wrapperRef}>
      <div
        ref={scrollRef}
        role="grid"
        aria-label={ariaLabel}
        className="overflow-x-auto pb-1"
      >
        <div className="w-full min-w-max sm:min-w-0">
          {/* 52 columns x 7 rows (Sunday at top), full width on desktop, min 11px cells on mobile */}
          <div className="grid w-full grid-cols-[repeat(52,minmax(11px,1fr))] gap-[3px]">
            {visibleWeeks.map((week, colIdx) => {
              const colDelay = (colIdx / totalCols) * 0.38;

              return (
                <m.div
                  key={week.days[0]?.date ?? colIdx}
                  role="row"
                  initial={{ opacity: shouldReduceMotion ? 1 : 0 }}
                  animate={{
                    opacity: shouldReduceMotion || inView ? 1 : 0,
                  }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 0.22, delay: colDelay, ease: "linear" }
                  }
                  className="grid grid-rows-7 gap-[3px]"
                >
                  {Array.from({ length: 7 }).map((_, rowIdx) => {
                    const day = week.days[rowIdx];
                    if (!day) {
                      return (
                        <span
                          key={`empty-${colIdx}-${rowIdx}`}
                          aria-hidden="true"
                          className="aspect-square w-full"
                        />
                      );
                    }

                    const flatIdx = flatIndexMap.get(`${colIdx}-${rowIdx}`) ?? 0;
                    const level = getLevel(day.count);
                    const readout = formatCellReadout(day);

                    return (
                      <span
                        key={day.date}
                        ref={(el) => {
                          cellRefs.current[flatIdx] = el;
                        }}
                        role="gridcell"
                        tabIndex={flatIdx === activeTabIndex ? 0 : -1}
                        aria-label={readout}
                        onMouseEnter={() => setActiveDay(day)}
                        onMouseLeave={() =>
                          setActiveDay((curr) =>
                            curr?.date === day.date ? null : curr
                          )
                        }
                        onFocus={() => {
                          setRovingIndex(flatIdx);
                          setActiveDay(day);
                        }}
                        onBlur={() =>
                          setActiveDay((curr) =>
                            curr?.date === day.date ? null : curr
                          )
                        }
                        onKeyDown={(e) =>
                          handleCellKeyDown(e, colIdx, rowIdx, flatIdx)
                        }
                        style={{ backgroundColor: LEVEL_STYLES[level] }}
                        className="aspect-square w-full rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
                      />
                    );
                  })}
                </m.div>
              );
            })}
          </div>

          {/* Month labels aligned under the first column of each month */}
          <div
            aria-hidden="true"
            className="mt-2 grid w-full grid-cols-[repeat(52,minmax(11px,1fr))] gap-[3px] font-mono text-[12px] text-muted"
          >
            {monthLabels.map((m) => (
              <span
                key={`${m.label}-${m.colIndex}`}
                style={{ gridColumnStart: m.colIndex + 1 }}
                className="whitespace-nowrap leading-none"
              >
                {m.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive readout + right-aligned legend */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 font-mono text-[12px] text-muted">
        <p aria-live="polite" className="min-h-[18px]">
          {activeDay ? (
            <span className="text-text">{formatCellReadout(activeDay)}</span>
          ) : (
            <span>{defaultReadout}</span>
          )}
        </p>

        <div
          aria-hidden="true"
          className="ml-auto flex items-center gap-1.5"
        >
          <span>less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              style={{ backgroundColor: LEVEL_STYLES[lvl] }}
              className="h-[11px] w-[11px] rounded-[2px]"
            />
          ))}
          <span>more</span>
        </div>
      </div>
    </div>
  );
}
