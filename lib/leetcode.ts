import leetcodeSnapshotJson from "@/data/leetcode-snapshot.json";
import { computeCurrentStreak } from "@/lib/time";
import type {
  CalendarDay,
  CalendarWeek,
  DifficultyLevel,
  NormalizedEvent,
} from "@/lib/types";

export interface LeetcodeSolvedCounts {
  easy: number;
  medium: number;
  hard: number;
  total: number;
}

export interface LeetcodeData {
  events: NormalizedEvent[];
  solved: LeetcodeSolvedCounts;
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

interface RawRecentAcSubmission {
  title?: string;
  titleSlug?: string;
  timestamp?: string;
}

interface RawAcSubmissionNum {
  difficulty?: string;
  count?: number;
}

interface RawProfileQueryResponse {
  data?: {
    recentAcSubmissionList?: RawRecentAcSubmission[] | null;
    matchedUser?: {
      submitStats?: {
        acSubmissionNum?: RawAcSubmissionNum[];
      } | null;
      userCalendar?: {
        submissionCalendar?: string | null;
      } | null;
    } | null;
  };
  errors?: { message: string }[];
}

interface RawDifficultiesQueryResponse {
  data?: Record<string, { difficulty?: string } | null>;
  errors?: { message: string }[];
}

const LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql";
const LEETCODE_HEADERS = {
  "Content-Type": "application/json",
  Referer: "https://leetcode.com",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};

const PROFILE_QUERY = `
  query LeetcodeUserProfile($username: String!, $limit: Int!) {
    recentAcSubmissionList(username: $username, limit: $limit) {
      title
      titleSlug
      timestamp
    }
    matchedUser(username: $username) {
      submitStats: submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
      userCalendar {
        submissionCalendar
      }
    }
  }
`;

function getFallbackSnapshot(): LeetcodeData {
  const snap = leetcodeSnapshotJson as LeetcodeData;
  return {
    events: snap.events,
    solved: snap.solved,
    calendar: snap.calendar,
    streak: snap.streak,
    syncedAt: snap.syncedAt,
    stale: true,
  };
}

function normalizeDifficulty(raw?: string): DifficultyLevel | undefined {
  if (raw === "Easy" || raw === "Medium" || raw === "Hard") {
    return raw;
  }
  return undefined;
}

function parseSolvedCounts(
  acNums: RawAcSubmissionNum[]
): LeetcodeSolvedCounts {
  let easy = 0;
  let medium = 0;
  let hard = 0;
  let all = 0;

  for (const item of acNums) {
    const count = typeof item.count === "number" ? item.count : 0;
    if (item.difficulty === "Easy") easy = count;
    else if (item.difficulty === "Medium") medium = count;
    else if (item.difficulty === "Hard") hard = count;
    else if (item.difficulty === "All") all = count;
  }

  return {
    easy,
    medium,
    hard,
    total: all || easy + medium + hard,
  };
}

function buildFiftyTwoWeekCalendar(
  submissionCalendarJson: string,
  now: Date
): { total: number; weeks: CalendarWeek[] } {
  const parsed = JSON.parse(submissionCalendarJson || "{}") as Record<
    string,
    unknown
  >;
  const countsByDate = new Map<string, number>();

  for (const [unixSecStr, rawCount] of Object.entries(parsed)) {
    const unixSeconds = Number(unixSecStr);
    const count = Number(rawCount);
    if (!Number.isFinite(unixSeconds) || !Number.isFinite(count) || count <= 0) {
      continue;
    }
    const isoDate = new Date(unixSeconds * 1000).toISOString().slice(0, 10);
    countsByDate.set(isoDate, (countsByDate.get(isoDate) ?? 0) + count);
  }

  const todayUtcMs = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  const todayDayOfWeek = new Date(todayUtcMs).getUTCDay();
  const currentWeekSundayMs = todayUtcMs - todayDayOfWeek * 86_400_000;
  const startSundayMs = currentWeekSundayMs - 51 * 7 * 86_400_000;

  const weeks: CalendarWeek[] = [];
  let total = 0;

  for (let w = 0; w < 52; w += 1) {
    const days: CalendarDay[] = [];
    const maxDay = w === 51 ? todayDayOfWeek : 6;

    for (let d = 0; d <= maxDay; d += 1) {
      const dayMs = startSundayMs + (w * 7 + d) * 86_400_000;
      const date = new Date(dayMs).toISOString().slice(0, 10);
      const count = countsByDate.get(date) ?? 0;
      total += count;
      days.push({ date, count });
    }

    weeks.push({ days });
  }

  return { total, weeks };
}

async function fetchSlugDifficulties(
  slugs: string[]
): Promise<Map<string, DifficultyLevel>> {
  const map = new Map<string, DifficultyLevel>();
  if (slugs.length === 0) {
    return map;
  }

  const varDecls = slugs.map((_, i) => `$s${i}: String!`).join(", ");
  const fields = slugs
    .map((_, i) => `q${i}: question(titleSlug: $s${i}) { difficulty }`)
    .join("\n    ");
  const query = `query QuestionDifficulties(${varDecls}) {\n    ${fields}\n  }`;
  const variables = Object.fromEntries(slugs.map((slug, i) => [`s${i}`, slug]));

  const res = await fetch(LEETCODE_GRAPHQL_URL, {
    method: "POST",
    headers: LEETCODE_HEADERS,
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 600 },
  });

  if (!res.ok) {
    throw new Error(`LeetCode difficulties HTTP ${res.status}`);
  }

  const json = (await res.json()) as RawDifficultiesQueryResponse;
  if (json.errors?.length || !json.data) {
    throw new Error("LeetCode difficulties GraphQL error");
  }

  slugs.forEach((slug, i) => {
    const diff = normalizeDifficulty(json.data?.[`q${i}`]?.difficulty);
    if (diff) {
      map.set(slug, diff);
    }
  });

  return map;
}

/**
 * Fetches recent accepted LeetCode submissions (with difficulties), solved counts,
 * 52-week Sunday-start submission calendar, and current streak.
 * Falls back to `data/leetcode-snapshot.json` with `stale: true` on any error.
 */
export async function fetchLeetcodeData(
  username = "Sarvani_Vadavalli"
): Promise<LeetcodeData> {
  try {
    const profileRes = await fetch(LEETCODE_GRAPHQL_URL, {
      method: "POST",
      headers: LEETCODE_HEADERS,
      body: JSON.stringify({
        query: PROFILE_QUERY,
        variables: { username, limit: 8 },
      }),
      next: { revalidate: 600 },
    });

    if (!profileRes.ok) {
      return getFallbackSnapshot();
    }

    const profileJson = (await profileRes.json()) as RawProfileQueryResponse;
    if (profileJson.errors?.length || !profileJson.data?.matchedUser) {
      return getFallbackSnapshot();
    }

    const matchedUser = profileJson.data.matchedUser;
    const rawRecent = profileJson.data.recentAcSubmissionList ?? [];

    const validRecent = rawRecent.filter(
      (
        item
      ): item is { title: string; titleSlug: string; timestamp: string } =>
        Boolean(item.title && item.titleSlug && item.timestamp) &&
        /^[a-z0-9-]+$/i.test(item.titleSlug ?? "") &&
        Number.isFinite(Number(item.timestamp))
    );

    const uniqueSlugs = Array.from(
      new Set(validRecent.map((item) => item.titleSlug))
    );

    const difficultyBySlug = await fetchSlugDifficulties(uniqueSlugs);

    const events: NormalizedEvent[] = validRecent.slice(0, 8).map((item) => ({
      source: "leetcode",
      type: "solve",
      message: item.title,
      difficulty: difficultyBySlug.get(item.titleSlug),
      timestamp: new Date(Number(item.timestamp) * 1000).toISOString(),
      url: `https://leetcode.com/problems/${item.titleSlug}/`,
    }));

    const solved = parseSolvedCounts(
      matchedUser.submitStats?.acSubmissionNum ?? []
    );

    const now = new Date();
    const calendar = buildFiftyTwoWeekCalendar(
      matchedUser.userCalendar?.submissionCalendar ?? "{}",
      now
    );

    return {
      events,
      solved,
      calendar,
      streak: {
        current: computeCurrentStreak(calendar.weeks, now),
      },
      syncedAt: now.toISOString(),
      stale: false,
    };
  } catch {
    return getFallbackSnapshot();
  }
}
