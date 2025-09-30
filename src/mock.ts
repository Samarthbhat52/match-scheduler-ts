import type { SchedulerConfigDTO, TeamDTO, PlayerDTO } from "./config";

// --- Raw Data Preserved from Original File ---

const playersData = new Map<number, { id: number; name: string }>([
  [1, { id: 1, name: "Alice" }],
  [2, { id: 2, name: "Bob" }],
  [3, { id: 3, name: "Charlie" }],
  [4, { id: 4, name: "David" }],
  [5, { id: 5, name: "Eve" }],
  [6, { id: 6, name: "Frank" }],
  [7, { id: 7, name: "Grace" }],
  [8, { id: 8, name: "Henry" }],
  [9, { id: 9, name: "Ivy" }],
  [10, { id: 10, name: "Jack" }],
  [11, { id: 11, name: "Kate" }],
  [12, { id: 12, name: "Liam" }],
  [13, { id: 13, name: "Mona" }],
  [14, { id: 14, name: "Noah" }],
  [15, { id: 15, name: "Olivia" }],
  [16, { id: 16, name: "Paul" }],
  [17, { id: 17, name: "Quinn" }],
  [18, { id: 18, name: "Ruth" }],
  [19, { id: 19, name: "Sam" }],
  [20, { id: 20, name: "Tina" }],
]);

const teamsData = new Map<
  number,
  { id: number; player1Id: number; player2Id: number }
>([
  // Group A teams
  [101, { id: 101, player1Id: 1, player2Id: 2 }], // Alice + Bob
  [102, { id: 102, player1Id: 3, player2Id: 4 }], // Charlie + David
  [103, { id: 103, player1Id: 5, player2Id: 6 }], // Eve + Frank

  // Group B teams
  [104, { id: 104, player1Id: 7, player2Id: 8 }], // Grace + Henry
  [105, { id: 105, player1Id: 9, player2Id: 10 }], // Ivy + Jack
  [106, { id: 106, player1Id: 11, player2Id: 12 }], // Kate + Liam

  // ---- Track 2 (8 Teams, Knockout) ----
  [201, { id: 201, player1Id: 13, player2Id: 14 }],
  [202, { id: 202, player1Id: 15, player2Id: 16 }],
  [203, { id: 203, player1Id: 17, player2Id: 18 }],
  [204, { id: 204, player1Id: 19, player2Id: 20 }],
  [205, { id: 205, player1Id: 1, player2Id: 9 }],
  [206, { id: 206, player1Id: 2, player2Id: 10 }],
  [207, { id: 207, player1Id: 3, player2Id: 5 }],
  [208, { id: 208, player1Id: 4, player2Id: 6 }],
]);

const courtsData = [
  { id: 1, name: "Court 1" },
  { id: 2, name: "Court 2" },
  { id: 3, name: "Court 3" },
];

const MATCH_DURATION_MS = 30 * 60 * 1000; // 30 minutes

const allMatchesRawData = [
  // --- Group A Matches ---
  {
    id: 1,
    trackId: 1,
    stage: 1,
    team1Id: 101,
    team2Id: 102,
    duration: MATCH_DURATION_MS,
  },
  {
    id: 2,
    trackId: 1,
    stage: 1,
    team1Id: 101,
    team2Id: 103,
    duration: MATCH_DURATION_MS,
  },
  {
    id: 3,
    trackId: 1,
    stage: 1,
    team1Id: 102,
    team2Id: 103,
    duration: MATCH_DURATION_MS,
  },
  // --- Group B Matches ---
  {
    id: 4,
    trackId: 1,
    stage: 1,
    team1Id: 104,
    team2Id: 105,
    duration: MATCH_DURATION_MS,
  },
  {
    id: 5,
    trackId: 1,
    stage: 1,
    team1Id: 104,
    team2Id: 106,
    duration: MATCH_DURATION_MS,
  },
  {
    id: 6,
    trackId: 1,
    stage: 1,
    team1Id: 105,
    team2Id: 106,
    duration: MATCH_DURATION_MS,
  },
  // --- Round Robin Finals ---
  {
    id: 7,
    trackId: 1,
    stage: 2,
    team1Id: null,
    team2Id: null,
    duration: MATCH_DURATION_MS,
  },
  {
    id: 8,
    trackId: 1,
    stage: 2,
    team1Id: null,
    team2Id: null,
    duration: MATCH_DURATION_MS,
  },
  // --- Knockout Quarterfinals ---
  {
    id: 9,
    trackId: 2,
    stage: 1,
    team1Id: 201,
    team2Id: 202,
    duration: MATCH_DURATION_MS,
  },
  {
    id: 10,
    trackId: 2,
    stage: 1,
    team1Id: 203,
    team2Id: 204,
    duration: MATCH_DURATION_MS,
  },
  {
    id: 11,
    trackId: 2,
    stage: 1,
    team1Id: 205,
    team2Id: 206,
    duration: MATCH_DURATION_MS,
  },
  {
    id: 12,
    trackId: 2,
    stage: 1,
    team1Id: 207,
    team2Id: 208,
    duration: MATCH_DURATION_MS,
  },
  // --- Knockout Semifinals ---
  {
    id: 13,
    trackId: 2,
    stage: 2,
    team1Id: null,
    team2Id: null,
    duration: MATCH_DURATION_MS,
  },
  {
    id: 14,
    trackId: 2,
    stage: 2,
    team1Id: null,
    team2Id: null,
    duration: MATCH_DURATION_MS,
  },
  // --- Knockout Final ---
  {
    id: 15,
    trackId: 2,
    stage: 3,
    team1Id: null,
    team2Id: null,
    duration: MATCH_DURATION_MS,
  },
];

// --- DTO Transformation ---

const getPlayerDto = (id: number): PlayerDTO => {
  const player = playersData.get(id);
  if (!player) throw new Error(`Player with id ${id} not found`);
  return { id: player.id, name: player.name };
};

const getTeamDto = (id: number | null): TeamDTO | null => {
  if (id === null) return null;
  const team = teamsData.get(id);
  if (!team) throw new Error(`Team with id ${id} not found`);
  return {
    id: team.id,
    player1: getPlayerDto(team.player1Id),
    player2: getPlayerDto(team.player2Id),
  };
};

export const mockSchedulerData: SchedulerConfigDTO = {
  courts: courtsData,
  matches: allMatchesRawData.map((match) => ({
    id: match.id,
    trackId: match.trackId,
    stage: match.stage,
    team1: getTeamDto(match.team1Id),
    team2: getTeamDto(match.team2Id),
    estimatedDuration: match.duration,
  })),
  constraints: {
    TOURNAMENT_DAYS: [
      {
        startTime: "2025-09-20T09:00:00",
        endTime: "2025-09-20T18:00:00",
        breakTimes: [
          {
            startTime: "2025-09-20T12:00:00",
            endTime: "2025-09-20T13:00:00",
          },
        ],
      },
    ],
    MATCH_DURATION_MS: MATCH_DURATION_MS,
    MIN_PLAYER_BREAK_MS: 30 * 60 * 1000, // 15 minutes
    COURT_PREP_TIME_MS: 15 * 60 * 1000, // 5 minutes
    STAGE_REST_MS: 30 * 60 * 1000, // 1 hour
  },
};
