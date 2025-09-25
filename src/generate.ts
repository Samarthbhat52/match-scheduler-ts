import type { Court, Player, Team } from "./models";
import { Match } from "./models";
import { MATCH_DURATION_MS } from "./config";

export const players = new Map<number, Player>([
  [1, { id: 1, name: "Alice", schedule: [] }],
  [2, { id: 2, name: "Bob", schedule: [] }],
  [3, { id: 3, name: "Charlie", schedule: [] }],
  [4, { id: 4, name: "David", schedule: [] }],
  [5, { id: 5, name: "Eve", schedule: [] }],
  [6, { id: 6, name: "Frank", schedule: [] }],
  [7, { id: 7, name: "Grace", schedule: [] }],
  [8, { id: 8, name: "Henry", schedule: [] }],
  [9, { id: 9, name: "Ivy", schedule: [] }],
  [10, { id: 10, name: "Jack", schedule: [] }],
  [11, { id: 11, name: "Kate", schedule: [] }],
  [12, { id: 12, name: "Liam", schedule: [] }],
  [13, { id: 13, name: "Mona", schedule: [] }],
  [14, { id: 14, name: "Noah", schedule: [] }],
  [15, { id: 15, name: "Olivia", schedule: [] }],
  [16, { id: 16, name: "Paul", schedule: [] }],
  [17, { id: 17, name: "Quinn", schedule: [] }],
  [18, { id: 18, name: "Ruth", schedule: [] }],
  [19, { id: 19, name: "Sam", schedule: [] }],
  [20, { id: 20, name: "Tina", schedule: [] }],
]);

export const courts: Court[] = [
  { id: 1, name: "Court 1", schedule: [] },
  { id: 2, name: "Court 2", schedule: [] },
  { id: 3, name: "Court 3", schedule: [] },
];

export const tracks = new Map([
  [1, { name: "Round Robin" }],
  [2, { name: "Doubles Knockout" }],
]);

export const teams = new Map<number, Team>([
  // Group A teams
  [101, { id: 101, player1Id: 1, player2Id: 2 }], // Alice + Bob
  [102, { id: 102, player1Id: 3, player2Id: 4 }], // Charlie + David
  [103, { id: 103, player1Id: 5, player2Id: 6 }], // Eve + Frank

  // Group B teams
  [104, { id: 104, player1Id: 7, player2Id: 8 }], // Grace + Henry
  [105, { id: 105, player1Id: 9, player2Id: 10 }], // Ivy + Jack
  [106, { id: 106, player1Id: 11, player2Id: 12 }], // Kate + Liam

  // ---- Track 2 (8 Teams, Knockout) stays same as earlier ----
  [201, { id: 201, player1Id: 13, player2Id: 14 }],
  [202, { id: 202, player1Id: 15, player2Id: 16 }],
  [203, { id: 203, player1Id: 17, player2Id: 18 }],
  [204, { id: 204, player1Id: 19, player2Id: 20 }],
  [205, { id: 205, player1Id: 1, player2Id: 9 }], // Overlaps for Alice
  [206, { id: 206, player1Id: 2, player2Id: 10 }], // Overlaps for Bob
  [207, { id: 207, player1Id: 3, player2Id: 5 }],
  [208, { id: 208, player1Id: 4, player2Id: 6 }],
]);

const tournamentStartTime = new Date("2025-09-20T09:00:00");

// --- Group A Matches ---
const groupAMatches: Match[] = [
  new Match(1, 1, 1, 101, 102, MATCH_DURATION_MS, tournamentStartTime),
  new Match(2, 1, 1, 101, 103, MATCH_DURATION_MS, tournamentStartTime),
  new Match(3, 1, 1, 102, 103, MATCH_DURATION_MS, tournamentStartTime),
];

// --- Group B Matches ---
const groupBMatches: Match[] = [
  new Match(4, 1, 1, 104, 105, MATCH_DURATION_MS, tournamentStartTime),
  new Match(5, 1, 1, 104, 106, MATCH_DURATION_MS, tournamentStartTime),
  new Match(6, 1, 1, 105, 106, MATCH_DURATION_MS, tournamentStartTime),
];

const rr_final: Match[] = [
  new Match(7, 1, 2, null, null, MATCH_DURATION_MS, tournamentStartTime),
  new Match(8, 1, 2, null, null, MATCH_DURATION_MS, tournamentStartTime),
];
// Quarterfinals
const qf1 = new Match(
  9,
  2,
  1,
  201,
  202,
  MATCH_DURATION_MS,
  tournamentStartTime
);
const qf2 = new Match(
  10,
  2,
  1,
  203,
  204,
  MATCH_DURATION_MS,
  tournamentStartTime
);
const qf3 = new Match(
  11,
  2,
  1,
  205,
  206,
  MATCH_DURATION_MS,
  tournamentStartTime
);
const qf4 = new Match(
  12,
  2,
  1,
  207,
  208,
  MATCH_DURATION_MS,
  tournamentStartTime
);

// Semifinals
const sf1 = new Match(
  13,
  2,
  2,
  null,
  null,
  MATCH_DURATION_MS,
  tournamentStartTime
);
const sf2 = new Match(
  14,
  2,
  2,
  null,
  null,
  MATCH_DURATION_MS,
  tournamentStartTime
);

// Final
const final = new Match(
  15,
  2,
  3,
  null,
  null,
  MATCH_DURATION_MS,
  tournamentStartTime
);

export const stages = new Map<number, Match[]>([
  [1, [...groupAMatches, ...groupBMatches, qf1, qf2, qf3, qf4]],
  [2, [...rr_final, sf1, sf2]],
  [3, [final]],
]);

export const initialMatches: Match[] = [
  ...groupAMatches,
  ...groupBMatches,
  qf1,
  qf2,
  qf3,
  qf4,
  sf1,
  sf2,
  final,
];
