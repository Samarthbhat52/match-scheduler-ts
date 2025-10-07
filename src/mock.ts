import type { SchedulerConfigDTO, PlayerDTO, TeamDTO } from "./config";

// --- PLAYERS (16 total) ---
const players: PlayerDTO[] = [
  { id: 1, name: "Alice" },
  { id: 2, name: "Bob" },
  { id: 3, name: "Charlie" },
  { id: 4, name: "David" },
  { id: 5, name: "Eve" },
  { id: 6, name: "Frank" },
  { id: 7, name: "Grace" },
  { id: 8, name: "Hank" },
  { id: 9, name: "Ivy" },
  { id: 10, name: "Jack" },
  { id: 11, name: "Kate" },
  { id: 12, name: "Liam" },
  { id: 13, name: "Mona" },
  { id: 14, name: "Noah" },
  { id: 15, name: "Olivia" },
  { id: 16, name: "Paul" },
];

// --- TEAMS (no overlap, 8 total) ---
const teams: TeamDTO[] = [
  { id: 101, player1: players[0], player2: players[1] }, // Alice + Bob
  { id: 102, player1: players[2], player2: players[3] }, // Charlie + David
  { id: 103, player1: players[4], player2: players[5] }, // Eve + Frank
  { id: 104, player1: players[6], player2: players[7] }, // Grace + Hank
  { id: 201, player1: players[8], player2: players[9] }, // Ivy + Jack
  { id: 202, player1: players[10], player2: players[11] }, // Kate + Liam
  { id: 203, player1: players[12], player2: players[13] }, // Mona + Noah
  { id: 204, player1: players[14], player2: players[15] }, // Olivia + Paul
];

// --- COURTS ---
const courts = [
  { id: 1, name: "Court 1" },
  { id: 2, name: "Court 2" },
  { id: 3, name: "Court 3" },
];

// --- TRACKS ---
const tracks = [
  { id: 1, name: "track 1" },
  { id: 2, name: "track 2" },
];

// --- MATCHES ---
const MATCH_DURATION_MS = 30 * 60 * 1000; // 30 minutes

/**
 * ROUND ROBIN GENERATION:
 * For N teams in round robin → total matches = N * (N - 1) / 2
 * For 4 teams, matches = 6.
 */
const roundRobinTeams = [teams[0], teams[1], teams[2], teams[3]];
const roundRobinMatches = (() => {
  const matches = [];
  let matchId = 1;
  for (let i = 0; i < roundRobinTeams.length; i++) {
    for (let j = i + 1; j < roundRobinTeams.length; j++) {
      matches.push({
        id: matchId++,
        trackId: 1,
        stage: 1,
        team1: roundRobinTeams[i],
        team2: roundRobinTeams[j],
        estimatedDuration: MATCH_DURATION_MS,
      });
    }
  }
  return matches;
})();

// --- Knockout Matches (Track 2) ---
const knockoutMatches = [
  // Quarterfinals (4 matches)
  {
    id: 100,
    trackId: 2,
    stage: 1,
    team1: teams[4],
    team2: teams[5],
    estimatedDuration: MATCH_DURATION_MS,
  },
  {
    id: 101,
    trackId: 2,
    stage: 1,
    team1: teams[6],
    team2: teams[7],
    estimatedDuration: MATCH_DURATION_MS,
  },
  // Semifinals (2 matches - placeholders)
  {
    id: 102,
    trackId: 2,
    stage: 2,
    team1: null,
    team2: null,
    estimatedDuration: MATCH_DURATION_MS,
  },
  {
    id: 103,
    trackId: 2,
    stage: 2,
    team1: null,
    team2: null,
    estimatedDuration: MATCH_DURATION_MS,
  },
  // Final (placeholder)
  {
    id: 104,
    trackId: 2,
    stage: 3,
    team1: null,
    team2: null,
    estimatedDuration: MATCH_DURATION_MS,
  },
];

// --- FINAL MATCH COLLECTION ---
const matches = [...roundRobinMatches, ...knockoutMatches];

// --- FINAL MOCK CONFIG ---
export const mockSchedulerData: SchedulerConfigDTO = {
  courts,
  matches,
  tracks,
  constraints: {
    TOURNAMENT_DAYS: [
      {
        startTime: "2025-09-20T09:00:00",
        endTime: "2025-09-20T18:00:00",
        unavailableSlots: [
          {
            startTime: "2025-09-20T12:00:00",
            endTime: "2025-09-20T13:00:00",
          },
        ],
      },
      {
        startTime: "2025-09-21T09:00:00",
        endTime: "2025-09-21T17:00:00",
        unavailableSlots: [],
      },
    ],
    MATCH_DURATION_MS,
    MIN_PLAYER_BREAK_MS: 30 * 60 * 1000,
    COURT_PREP_TIME_MS: 15 * 60 * 1000,
    STAGE_REST_MS: 30 * 60 * 1000,
  },
};
