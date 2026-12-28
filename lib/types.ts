export type DifficultyLevel = "Easy" | "Medium" | "Hard";

export interface NormalizedEvent {
  source: "github" | "leetcode";
  type: "push" | "pr" | "create" | "solve";
  repo?: string;
  message: string;
  difficulty?: DifficultyLevel;
  timestamp: string;
  url?: string;
}

export interface CalendarDay {
  date: string;
  count: number;
}

export interface CalendarWeek {
  days: CalendarDay[];
}
