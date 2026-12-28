import githubSnapshotJson from "@/data/github-snapshot.json";
import { computeCurrentStreak } from "@/lib/time";
import type { CalendarDay, CalendarWeek, NormalizedEvent } from "@/lib/types";

export type {
  NormalizedEvent,
  CalendarDay as GithubCalendarDay,
  CalendarWeek as GithubCalendarWeek,
};
export { computeCurrentStreak };

export interface GithubData {
  events: NormalizedEvent[];
  calendar: {
    total: number;
    weeks: CalendarWeek[];
  };
  streak: {
    current: number;
  };
  syncedAt: string;
  stale: boolean;
}

interface RawGithubCommit {
  sha?: string;
  message?: string;
}

interface RawGithubEvent {
  type?: string;
  created_at?: string;
  repo?: {
    name?: string;
  };
  payload?: {
    ref?: string | null;
    ref_type?: string | null;
    head?: string;
    number?: number;
    commits?: RawGithubCommit[];
    pull_request?: {
      title?: string;
      html_url?: string;
    };
  };
}

interface RawGraphqlCalendarResponse {
  data?: {
    user?: {
      contributionsCollection?: {
        contributionCalendar?: {
          totalContributions: number;
          weeks: {
            contributionDays: {
              date: string;
              contributionCount: number;
            }[];
          }[];
        };
      };
    };
  };
  errors?: { message: string }[];
}

const CALENDAR_QUERY = `
  query ContributionCalendar($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
  }
`;

function getFallbackSnapshot(): GithubData {
  const snap = githubSnapshotJson as GithubData;
  return {
    events: snap.events,
    calendar: snap.calendar,
    streak: snap.streak,
    syncedAt: snap.syncedAt,
    stale: true,
  };
}

function firstLine(text: string): string {
  return (text.split(/\r?\n/)[0] ?? "").trim();
}

function shortRepoName(fullName: string): string {
  const parts = fullName.split("/");
  return parts[parts.length - 1] || fullName;
}

function normalizeEvents(rawEvents: RawGithubEvent[]): NormalizedEvent[] {
  const normalized: NormalizedEvent[] = [];

  for (const event of rawEvents) {
    const fullRepo = event.repo?.name;
    const timestamp = event.created_at;
    if (!fullRepo || !timestamp) {
      continue;
    }

    const repo = shortRepoName(fullRepo);
    const repoUrl = `https://github.com/${fullRepo}`;

    if (event.type === "PushEvent") {
      const commits = event.payload?.commits ?? [];
      const latestCommit =
        commits.length > 0 ? commits[commits.length - 1] : undefined;
      const commitMsg = latestCommit?.message
        ? firstLine(latestCommit.message)
        : "";
      const branch = (event.payload?.ref ?? "").replace(/^refs\/heads\//, "");
      const message =
        commitMsg || (branch ? `pushed to ${branch}` : "pushed commits");
      const sha = latestCommit?.sha || event.payload?.head;

      normalized.push({
        source: "github",
        type: "push",
        repo,
        message,
        timestamp,
        url: sha ? `${repoUrl}/commit/${sha}` : repoUrl,
      });
    } else if (event.type === "PullRequestEvent") {
      const prTitle = event.payload?.pull_request?.title
        ? firstLine(event.payload.pull_request.title)
        : "";
      const prNumber = event.payload?.number;
      const message =
        prTitle || (prNumber ? `pull request #${prNumber}` : "pull request");

      normalized.push({
        source: "github",
        type: "pr",
        repo,
        message,
        timestamp,
        url: event.payload?.pull_request?.html_url || repoUrl,
      });
    } else if (event.type === "CreateEvent") {
      const refType = (event.payload?.ref_type ?? "repository").trim();
      const refName = (event.payload?.ref ?? "").trim();
      const message = refName ? `${refType} ${refName}` : refType;

      normalized.push({
        source: "github",
        type: "create",
        repo,
        message,
        timestamp,
        url: repoUrl,
      });
    }

    if (normalized.length >= 8) {
      break;
    }
  }

  return normalized;
}

/**
 * Fetches normalized GitHub activity events, 1-year contribution calendar, and streak for a user.
 * Falls back to the static snapshot with `stale: true` on missing token or upstream API error.
 */
export async function fetchGithubData(
  username = "SarvaniVadavalli"
): Promise<GithubData> {
  try {
    const token = process.env.GITHUB_TOKEN?.trim();
    if (!token) {
      return getFallbackSnapshot();
    }

    const authHeader = `Bearer ${token}`;

    const [eventsRes, graphqlRes] = await Promise.all([
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=30`,
        {
          headers: {
            Accept: "application/vnd.github+json",
            Authorization: authHeader,
            "X-GitHub-Api-Version": "2022-11-28",
          },
          next: { revalidate: 300 },
        }
      ),
      fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify({
          query: CALENDAR_QUERY,
          variables: { login: username },
        }),
        next: { revalidate: 300 },
      }),
    ]);

    if (!eventsRes.ok || !graphqlRes.ok) {
      return getFallbackSnapshot();
    }

    const rawEvents = (await eventsRes.json()) as unknown;
    const rawGraphql = (await graphqlRes.json()) as RawGraphqlCalendarResponse;

    if (!Array.isArray(rawEvents) || rawGraphql.errors?.length) {
      return getFallbackSnapshot();
    }

    const rawCalendar =
      rawGraphql.data?.user?.contributionsCollection?.contributionCalendar;
    if (!rawCalendar) {
      return getFallbackSnapshot();
    }

    const weeks: CalendarWeek[] = rawCalendar.weeks.map((week) => ({
      days: week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
      })),
    }));

    const now = new Date();

    return {
      events: normalizeEvents(rawEvents as RawGithubEvent[]),
      calendar: {
        total: rawCalendar.totalContributions,
        weeks,
      },
      streak: {
        current: computeCurrentStreak(weeks, now),
      },
      syncedAt: now.toISOString(),
      stale: false,
    };
  } catch {
    return getFallbackSnapshot();
  }
}
