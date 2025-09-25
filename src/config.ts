import type { TournamentDay } from "./models";

// --- Tournament Schedule ---
export const TOURNAMENT_DAYS: TournamentDay[] = [
  {
    startTime: new Date("2025-09-20T09:00:00"),
    endTime: new Date("2025-09-20T21:00:00"),
    breakStartTime: new Date("2025-09-20T12:00:00"),
    breakEndTime: new Date("2025-09-20T13:00:00"),
  },
  {
    startTime: new Date("2025-09-21T09:00:00"),
    endTime: new Date("2025-09-21T19:00:00"),
    breakStartTime: new Date("2025-09-21T13:00:00"),
    breakEndTime: new Date("2025-09-21T14:00:00"),
  },
];

// --- Scheduling Parameters (in milliseconds) ---
export const MATCH_DURATION_MS = 45 * 60 * 1000;
export const MIN_PLAYER_BREAK_MS = 30 * 60 * 1000;
export const COURT_PREP_TIME_MS = 15 * 60 * 1000;
export const STAGE_BREAK_MS = 30 * 60 * 1000;
