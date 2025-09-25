import type { Court, Player, Team } from "./models";
import { Match } from "./models";
import { MATCH_DURATION_MS } from "./config";

// --- EXPANDED: 32 players for a 16-team tournament ---
export const players = new Map<number, Player>(
  Array.from({ length: 32 }, (_, i) => [
    i + 1,
    { id: i + 1, name: `Player ${i + 1}`, schedule: [] },
  ]),
);

export const courts: Court[] = [
  { id: 1, name: "Court 1", schedule: [] },
  { id: 2, name: "Court 2", schedule: [] },
  { id: 3, name: "Court 3", schedule: [] },
];

export const tracks = new Map([
  [1, { name: "Round Robin" }],
  [2, { name: "Knockout" }],
]);

// --- EXPANDED: 16 teams for the knockout tournament ---
export const teams = new Map<number, Team>(
  Array.from({ length: 16 }, (_, i) => [
    i + 1,
    { id: i + 1, player1Id: 2 * i + 1, player2Id: 2 * i + 2 },
  ]),
);

const tournamentStartTime = new Date("2025-09-20T09:00:00");

// --- STAGE 1: Round of 16 (8 matches) ---
const r16_1 = new Match(1, 2, 1, 1, 2, MATCH_DURATION_MS, tournamentStartTime);
const r16_2 = new Match(2, 2, 1, 3, 4, MATCH_DURATION_MS, tournamentStartTime);
const r16_3 = new Match(3, 2, 1, 5, 6, MATCH_DURATION_MS, tournamentStartTime);
const r16_4 = new Match(4, 2, 1, 7, 8, MATCH_DURATION_MS, tournamentStartTime);
const r16_5 = new Match(5, 2, 1, 9, 10, MATCH_DURATION_MS, tournamentStartTime);
const r16_6 = new Match(
  6,
  2,
  1,
  11,
  12,
  MATCH_DURATION_MS,
  tournamentStartTime,
);
const r16_7 = new Match(
  7,
  2,
  1,
  13,
  14,
  MATCH_DURATION_MS,
  tournamentStartTime,
);
const r16_8 = new Match(
  8,
  2,
  1,
  15,
  16,
  MATCH_DURATION_MS,
  tournamentStartTime,
);

// --- STAGE 2: Quarter-Finals (4 matches, teams are TBD) ---
const qf1 = new Match(
  9,
  2,
  2,
  null,
  null,
  MATCH_DURATION_MS,
  tournamentStartTime,
  new Set([1, 2]),
);
const qf2 = new Match(
  10,
  2,
  2,
  null,
  null,
  MATCH_DURATION_MS,
  tournamentStartTime,
  new Set([3, 4]),
);
const qf3 = new Match(
  11,
  2,
  2,
  null,
  null,
  MATCH_DURATION_MS,
  tournamentStartTime,
  new Set([5, 6]),
);
const qf4 = new Match(
  12,
  2,
  2,
  null,
  null,
  MATCH_DURATION_MS,
  tournamentStartTime,
  new Set([7, 8]),
);

// --- STAGE 3: Semi-Finals (2 matches, teams are TBD) ---
const sf1 = new Match(
  13,
  2,
  3,
  null,
  null,
  MATCH_DURATION_MS,
  tournamentStartTime,
  new Set([9, 10]),
);
const sf2 = new Match(
  14,
  2,
  3,
  null,
  null,
  MATCH_DURATION_MS,
  tournamentStartTime,
  new Set([11, 12]),
);

// --- STAGE 4: Final (1 match, teams are TBD) ---
const final = new Match(
  15,
  2,
  4,
  null,
  null,
  MATCH_DURATION_MS,
  tournamentStartTime,
  new Set([13, 14]),
);

// Link dependencies
r16_1.dependentMatchId = 9;
r16_2.dependentMatchId = 9;
r16_3.dependentMatchId = 10;
r16_4.dependentMatchId = 10;
r16_5.dependentMatchId = 11;
r16_6.dependentMatchId = 11;
r16_7.dependentMatchId = 12;
r16_8.dependentMatchId = 12;

qf1.dependentMatchId = 13;
qf2.dependentMatchId = 13;
qf3.dependentMatchId = 14;
qf4.dependentMatchId = 14;

sf1.dependentMatchId = 15;
sf2.dependentMatchId = 15;

export const initialMatches: Match[] = [
  r16_1,
  r16_2,
  r16_3,
  r16_4,
  r16_5,
  r16_6,
  r16_7,
  r16_8,
  qf1,
  qf2,
  qf3,
  qf4,
  sf1,
  sf2,
  final,
];
