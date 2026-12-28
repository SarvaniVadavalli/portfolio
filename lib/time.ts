import type { CalendarWeek } from "@/lib/types";

function previousIsoDate(isoDate: string): string {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() - 1);
  return dt.toISOString().slice(0, 10);
}

/**
 * Formats an ISO timestamp into a compact relative string ("just now", "5m ago", "2h ago", "3d ago").
 */
export function relativeTime(iso: string, now: Date = new Date()): string {
  const timeMs = Date.parse(iso);
  if (!Number.isFinite(timeMs)) {
    return "";
  }

  const diffSeconds = Math.max(0, Math.floor((now.getTime() - timeMs) / 1000));

  if (diffSeconds < 60) {
    return "just now";
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

/**
 * Formats an ISO timestamp into a full human-readable date and time string for tooltips.
 */
export function formatFullDateTime(iso: string): string {
  const timeMs = Date.parse(iso);
  if (!Number.isFinite(timeMs)) {
    return iso;
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timeMs));
}

/**
 * Computes the current consecutive active-day streak ending today (or yesterday if today is 0).
 */
export function computeCurrentStreak(
  weeks: CalendarWeek[],
  now: Date = new Date()
): number {
  const todayIso = now.toISOString().slice(0, 10);
  const yesterdayIso = previousIsoDate(todayIso);

  const days = weeks
    .flatMap((week) => week.days)
    .filter((day) => day.date <= todayIso)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (days.length === 0) {
    return 0;
  }

  let idx = days.length - 1;

  if (days[idx].date === todayIso && days[idx].count === 0) {
    idx -= 1;
  }

  if (idx < 0) {
    return 0;
  }

  const anchorDate = days[idx].date;
  if (
    (anchorDate !== todayIso && anchorDate !== yesterdayIso) ||
    days[idx].count <= 0
  ) {
    return 0;
  }

  let streak = 0;
  let expectedDate = anchorDate;

  while (idx >= 0) {
    const day = days[idx];
    if (day.date !== expectedDate || day.count <= 0) {
      break;
    }
    streak += 1;
    expectedDate = previousIsoDate(expectedDate);
    idx -= 1;
  }

  return streak;
}
