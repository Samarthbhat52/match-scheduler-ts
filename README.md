# Tournament Scheduler TypeScript

A powerful, constraint-based tournament scheduling system written in TypeScript. This scheduler intelligently assigns matches to courts and time slots while respecting various constraints such as player availability, court capacity, tournament hours, and mandatory breaks.

## 📋 Table of Contents

- [Features](#features)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Core Concepts](#core-concepts)
- [Configuration](#configuration)
- [Examples](#examples)
- [API Reference](#api-reference)
- [Architecture](#architecture)
- [Contributing](#contributing)

## ✨ Features

- **Multi-Track Support**: Schedule multiple tournament formats simultaneously (e.g., Round Robin and Knockout)
- **Stage-Based Scheduling**: Organize matches into stages with automatic dependency management
- **Intelligent Constraint System**: Respects multiple constraints including:
  - Tournament operating hours
  - Mandatory breaks and lunch periods
  - Player rest requirements between matches
  - Court preparation time
  - Stage rest periods
- **Priority-Based Scheduling**: Uses a priority queue to optimize match scheduling
- **Conflict Detection**: Automatically detects and prevents scheduling conflicts
- **Flexible Configuration**: JSON-based configuration with support for:
  - Custom time slots
  - Player/court unavailability
  - Variable match durations
- **Comprehensive Reporting**: Detailed schedule summaries with match grouping by stage

## 🚀 Installation

```bash
# Clone the repository
git clone <repository-url>
cd scheduler-ts

# Install dependencies
npm install

# Build the project
npm run build

# Run the scheduler
node dist/main.js
```

## 🎯 Quick Start

```typescript
import { runScheduler } from "./core/scheduler";
import { initializeFromDTO } from "./config";
import { printScheduleSummary } from "./reporting";

// Define your tournament configuration
const config = {
  courts: [
    { id: 1, name: "Court 1" },
    { id: 2, name: "Court 2" },
  ],
  tracks: [{ id: 1, name: "Round Robin" }],
  matches: [
    {
      id: 1,
      trackId: 1,
      stage: 1,
      team1: {
        id: 101,
        player1: { id: 1, name: "Alice" },
        player2: { id: 2, name: "Bob" },
      },
      team2: {
        id: 102,
        player1: { id: 3, name: "Charlie" },
        player2: { id: 4, name: "David" },
      },
      estimatedDuration: 30 * 60 * 1000, // 30 minutes
    },
  ],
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
    ],
    MATCH_DURATION_MS: 30 * 60 * 1000,
    MIN_PLAYER_BREAK_MS: 30 * 60 * 1000,
    COURT_PREP_TIME_MS: 15 * 60 * 1000,
    STAGE_REST_MS: 30 * 60 * 1000,
  },
};

// Initialize and run the scheduler
const ctx = initializeFromDTO(config);
const { scheduled, unscheduled } = runScheduler(ctx);

// Print the schedule
printScheduleSummary(scheduled, ctx.courts, ctx.tracks);
```

## 🧩 Core Concepts

### Players and Teams

Players are individual participants, and teams consist of two players:

```typescript
// Player structure
const player = {
  id: 1,
  name: "Alice",
  unavailableSlots: [
    {
      startTime: "2025-09-20T14:00:00",
      endTime: "2025-09-20T15:00:00",
    },
  ],
};

// Team structure (2 players per team)
const team = {
  id: 101,
  player1: player1,
  player2: player2,
};
```

### Matches

Matches represent individual games between two teams:

```typescript
const match = {
  id: 1,
  trackId: 1, // Which tournament track
  stage: 1, // Stage number (1 = first round, 2 = second round, etc.)
  team1: team101,
  team2: team102,
  estimatedDuration: 30 * 60 * 1000, // milliseconds
};
```

### Stages

Stages group matches that must be completed before the next stage begins. For example:

- **Stage 1**: All quarterfinal matches
- **Stage 2**: All semifinal matches (can only start after Stage 1 completes)
- **Stage 3**: Final match

### Tracks

Tracks allow you to run multiple tournament formats simultaneously:

```typescript
const tracks = [
  { id: 1, name: "Round Robin" },
  { id: 2, name: "Knockout Tournament" },
];
```

### Constraints

The scheduler enforces several types of constraints:

1. **Tournament Hours**: Matches can only be scheduled during operating hours
2. **Court Availability**: Courts need preparation time between matches
3. **Player Availability**: Players need rest time between their matches
4. **Stage Rest**: Minimum time between stages
5. **Break Times**: Mandatory breaks (e.g., lunch)

## ⚙️ Configuration

### Full Configuration Example

```typescript
const config: SchedulerConfigDTO = {
  // Define available courts
  courts: [
    {
      id: 1,
      name: "Court 1",
      unavailableSlots: [
        // Optional: court maintenance times
        {
          startTime: "2025-09-20T15:00:00",
          endTime: "2025-09-20T16:00:00",
        },
      ],
    },
    { id: 2, name: "Court 2" },
    { id: 3, name: "Court 3" },
  ],

  // Define tournament tracks
  tracks: [
    { id: 1, name: "Men's Singles" },
    { id: 2, name: "Women's Singles" },
  ],

  // Define matches
  matches: [
    {
      id: 1,
      trackId: 1,
      stage: 1,
      team1: {
        id: 101,
        player1: { id: 1, name: "Player A" },
        player2: { id: 2, name: "Player B" },
      },
      team2: {
        id: 102,
        player1: { id: 3, name: "Player C" },
        player2: { id: 4, name: "Player D" },
      },
      estimatedDuration: 45 * 60 * 1000, // 45 minutes
    },
    // ... more matches
  ],

  // Define constraints
  constraints: {
    // Tournament schedule
    TOURNAMENT_DAYS: [
      {
        startTime: "2025-09-20T09:00:00",
        endTime: "2025-09-20T18:00:00",
        unavailableSlots: [
          // Lunch break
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

    // Default match duration
    MATCH_DURATION_MS: 30 * 60 * 1000, // 30 minutes

    // Minimum rest time for players between matches
    MIN_PLAYER_BREAK_MS: 30 * 60 * 1000, // 30 minutes

    // Court preparation/cleanup time
    COURT_PREP_TIME_MS: 15 * 60 * 1000, // 15 minutes

    // Rest time between stages
    STAGE_REST_MS: 30 * 60 * 1000, // 30 minutes
  },
};
```

## 📚 Examples

### Example 1: Simple Round Robin Tournament

```typescript
import { runScheduler } from "./core/scheduler";
import { initializeFromDTO } from "./config";
import { printScheduleSummary } from "./reporting";

// 4 teams, round robin format (6 matches total)
const players = [
  { id: 1, name: "Alice" },
  { id: 2, name: "Bob" },
  { id: 3, name: "Charlie" },
  { id: 4, name: "David" },
  { id: 5, name: "Eve" },
  { id: 6, name: "Frank" },
  { id: 7, name: "Grace" },
  { id: 8, name: "Hank" },
];

const teams = [
  { id: 1, player1: players[0], player2: players[1] },
  { id: 2, player1: players[2], player2: players[3] },
  { id: 3, player1: players[4], player2: players[5] },
  { id: 4, player1: players[6], player2: players[7] },
];

// Generate all round-robin matches
const matches = [];
let matchId = 1;
for (let i = 0; i < teams.length; i++) {
  for (let j = i + 1; j < teams.length; j++) {
    matches.push({
      id: matchId++,
      trackId: 1,
      stage: 1,
      team1: teams[i],
      team2: teams[j],
      estimatedDuration: 30 * 60 * 1000,
    });
  }
}

const config = {
  courts: [
    { id: 1, name: "Court A" },
    { id: 2, name: "Court B" },
  ],
  tracks: [{ id: 1, name: "Round Robin" }],
  matches,
  constraints: {
    TOURNAMENT_DAYS: [
      {
        startTime: "2025-10-20T09:00:00",
        endTime: "2025-10-20T17:00:00",
        unavailableSlots: [
          {
            startTime: "2025-10-20T12:00:00",
            endTime: "2025-10-20T13:00:00",
          },
        ],
      },
    ],
    MATCH_DURATION_MS: 30 * 60 * 1000,
    MIN_PLAYER_BREAK_MS: 30 * 60 * 1000,
    COURT_PREP_TIME_MS: 10 * 60 * 1000,
    STAGE_REST_MS: 0,
  },
};

const ctx = initializeFromDTO(config);
const { scheduled, unscheduled } = runScheduler(ctx);

console.log(
  `Successfully scheduled: ${scheduled.length}/${matches.length} matches`
);
printScheduleSummary(scheduled, ctx.courts, ctx.tracks);
```

### Example 2: Knockout Tournament with Stages

```typescript
// 8 teams, knockout format (QF -> SF -> F)
const teams = [
  {
    id: 1,
    player1: { id: 1, name: "Team1-P1" },
    player2: { id: 2, name: "Team1-P2" },
  },
  {
    id: 2,
    player1: { id: 3, name: "Team2-P1" },
    player2: { id: 4, name: "Team2-P2" },
  },
  {
    id: 3,
    player1: { id: 5, name: "Team3-P1" },
    player2: { id: 6, name: "Team3-P2" },
  },
  {
    id: 4,
    player1: { id: 7, name: "Team4-P1" },
    player2: { id: 8, name: "Team4-P2" },
  },
  {
    id: 5,
    player1: { id: 9, name: "Team5-P1" },
    player2: { id: 10, name: "Team5-P2" },
  },
  {
    id: 6,
    player1: { id: 11, name: "Team6-P1" },
    player2: { id: 12, name: "Team6-P2" },
  },
  {
    id: 7,
    player1: { id: 13, name: "Team7-P1" },
    player2: { id: 14, name: "Team7-P2" },
  },
  {
    id: 8,
    player1: { id: 15, name: "Team8-P1" },
    player2: { id: 16, name: "Team8-P2" },
  },
];

const matches = [
  // Stage 1: Quarterfinals (4 matches)
  {
    id: 1,
    trackId: 1,
    stage: 1,
    team1: teams[0],
    team2: teams[1],
    estimatedDuration: 45 * 60 * 1000,
  },
  {
    id: 2,
    trackId: 1,
    stage: 1,
    team1: teams[2],
    team2: teams[3],
    estimatedDuration: 45 * 60 * 1000,
  },
  {
    id: 3,
    trackId: 1,
    stage: 1,
    team1: teams[4],
    team2: teams[5],
    estimatedDuration: 45 * 60 * 1000,
  },
  {
    id: 4,
    trackId: 1,
    stage: 1,
    team1: teams[6],
    team2: teams[7],
    estimatedDuration: 45 * 60 * 1000,
  },

  // Stage 2: Semifinals (2 matches) - teams TBD
  {
    id: 5,
    trackId: 1,
    stage: 2,
    team1: null,
    team2: null,
    estimatedDuration: 60 * 60 * 1000,
  },
  {
    id: 6,
    trackId: 1,
    stage: 2,
    team1: null,
    team2: null,
    estimatedDuration: 60 * 60 * 1000,
  },

  // Stage 3: Final (1 match) - teams TBD
  {
    id: 7,
    trackId: 1,
    stage: 3,
    team1: null,
    team2: null,
    estimatedDuration: 90 * 60 * 1000,
  },
];

const config = {
  courts: [
    { id: 1, name: "Center Court" },
    { id: 2, name: "Court 2" },
  ],
  tracks: [{ id: 1, name: "Knockout Tournament" }],
  matches,
  constraints: {
    TOURNAMENT_DAYS: [
      {
        startTime: "2025-10-20T09:00:00",
        endTime: "2025-10-20T18:00:00",
        unavailableSlots: [],
      },
      {
        startTime: "2025-10-21T09:00:00",
        endTime: "2025-10-21T18:00:00",
        unavailableSlots: [],
      },
    ],
    MATCH_DURATION_MS: 60 * 60 * 1000,
    MIN_PLAYER_BREAK_MS: 60 * 60 * 1000, // 1 hour rest
    COURT_PREP_TIME_MS: 15 * 60 * 1000,
    STAGE_REST_MS: 60 * 60 * 1000, // 1 hour between stages
  },
};

const ctx = initializeFromDTO(config);
const { scheduled, unscheduled } = runScheduler(ctx);
printScheduleSummary(scheduled, ctx.courts, ctx.tracks);
```

### Example 3: Multi-Track Tournament

```typescript
// Run two separate tournaments simultaneously
const menPlayers = [
  { id: 1, name: "John" },
  { id: 2, name: "Mike" },
  { id: 3, name: "Steve" },
  { id: 4, name: "Tom" },
];

const womenPlayers = [
  { id: 11, name: "Sarah" },
  { id: 12, name: "Emma" },
  { id: 13, name: "Lisa" },
  { id: 14, name: "Anna" },
];

const menTeams = [
  { id: 101, player1: menPlayers[0], player2: menPlayers[1] },
  { id: 102, player1: menPlayers[2], player2: menPlayers[3] },
];

const womenTeams = [
  { id: 201, player1: womenPlayers[0], player2: womenPlayers[1] },
  { id: 202, player1: womenPlayers[2], player2: womenPlayers[3] },
];

const matches = [
  // Track 1: Men's tournament
  {
    id: 1,
    trackId: 1,
    stage: 1,
    team1: menTeams[0],
    team2: menTeams[1],
    estimatedDuration: 45 * 60 * 1000,
  },

  // Track 2: Women's tournament
  {
    id: 2,
    trackId: 2,
    stage: 1,
    team1: womenTeams[0],
    team2: womenTeams[1],
    estimatedDuration: 45 * 60 * 1000,
  },
];

const config = {
  courts: [
    { id: 1, name: "Court 1" },
    { id: 2, name: "Court 2" },
  ],
  tracks: [
    { id: 1, name: "Men's Doubles" },
    { id: 2, name: "Women's Doubles" },
  ],
  matches,
  constraints: {
    TOURNAMENT_DAYS: [
      {
        startTime: "2025-10-20T09:00:00",
        endTime: "2025-10-20T18:00:00",
        unavailableSlots: [
          {
            startTime: "2025-10-20T12:30:00",
            endTime: "2025-10-20T13:30:00",
          },
        ],
      },
    ],
    MATCH_DURATION_MS: 45 * 60 * 1000,
    MIN_PLAYER_BREAK_MS: 45 * 60 * 1000,
    COURT_PREP_TIME_MS: 10 * 60 * 1000,
    STAGE_REST_MS: 30 * 60 * 1000,
  },
};

const ctx = initializeFromDTO(config);
const { scheduled, unscheduled } = runScheduler(ctx);
printScheduleSummary(scheduled, ctx.courts, ctx.tracks);
```

### Example 4: Handling Player Unavailability

```typescript
// Some players have specific unavailable times
const players = [
  {
    id: 1,
    name: "Alice",
    unavailableSlots: [
      {
        startTime: "2025-10-20T14:00:00",
        endTime: "2025-10-20T15:30:00", // Alice unavailable 2-3:30pm
      },
    ],
  },
  {
    id: 2,
    name: "Bob",
    unavailableSlots: [
      {
        startTime: "2025-10-20T10:00:00",
        endTime: "2025-10-20T11:00:00", // Bob unavailable 10-11am
      },
    ],
  },
  { id: 3, name: "Charlie" },
  { id: 4, name: "David" },
];

const teams = [
  { id: 1, player1: players[0], player2: players[1] }, // Alice & Bob
  { id: 2, player1: players[2], player2: players[3] }, // Charlie & David
];

const matches = [
  {
    id: 1,
    trackId: 1,
    stage: 1,
    team1: teams[0],
    team2: teams[1],
    estimatedDuration: 30 * 60 * 1000,
  },
];

const config = {
  courts: [{ id: 1, name: "Court 1" }],
  tracks: [{ id: 1, name: "Tournament" }],
  matches,
  constraints: {
    TOURNAMENT_DAYS: [
      {
        startTime: "2025-10-20T09:00:00",
        endTime: "2025-10-20T17:00:00",
        unavailableSlots: [],
      },
    ],
    MATCH_DURATION_MS: 30 * 60 * 1000,
    MIN_PLAYER_BREAK_MS: 0, // No mandatory rest for this example
    COURT_PREP_TIME_MS: 10 * 60 * 1000,
    STAGE_REST_MS: 0,
  },
};

// The scheduler will automatically avoid Alice's 2-3:30pm and Bob's 10-11am slots
const ctx = initializeFromDTO(config);
const { scheduled } = runScheduler(ctx);
printScheduleSummary(scheduled, ctx.courts, ctx.tracks);
```

### Example 5: Weekend Tournament (Multiple Days)

```typescript
const config = {
  courts: [
    { id: 1, name: "Court A" },
    { id: 2, name: "Court B" },
    { id: 3, name: "Court C" },
  ],
  tracks: [{ id: 1, name: "Weekend Tournament" }],
  matches: [
    // ... your matches here
  ],
  constraints: {
    // Saturday and Sunday with different hours
    TOURNAMENT_DAYS: [
      {
        startTime: "2025-10-25T08:00:00", // Saturday
        endTime: "2025-10-25T20:00:00",
        unavailableSlots: [
          {
            startTime: "2025-10-25T12:00:00",
            endTime: "2025-10-25T13:00:00", // Lunch
          },
          {
            startTime: "2025-10-25T17:00:00",
            endTime: "2025-10-25T17:30:00", // Afternoon break
          },
        ],
      },
      {
        startTime: "2025-10-26T09:00:00", // Sunday
        endTime: "2025-10-26T18:00:00",
        unavailableSlots: [
          {
            startTime: "2025-10-26T12:30:00",
            endTime: "2025-10-26T13:30:00", // Lunch
          },
        ],
      },
    ],
    MATCH_DURATION_MS: 45 * 60 * 1000,
    MIN_PLAYER_BREAK_MS: 60 * 60 * 1000,
    COURT_PREP_TIME_MS: 15 * 60 * 1000,
    STAGE_REST_MS: 45 * 60 * 1000,
  },
};
```

## 📖 API Reference

### Core Functions

#### `initializeFromDTO(config: SchedulerConfigDTO): SchedulerContext`

Initializes the scheduler context from a configuration DTO.

**Parameters:**

- `config`: SchedulerConfigDTO - The tournament configuration

**Returns:** SchedulerContext - Initialized context for the scheduler

---

#### `runScheduler(ctx: SchedulerContext): { scheduled: Match[], unscheduled: Match[] }`

Runs the scheduling algorithm and returns scheduled and unscheduled matches.

**Parameters:**

- `ctx`: SchedulerContext - The scheduler context

**Returns:** Object containing:

- `scheduled`: Array of successfully scheduled matches
- `unscheduled`: Array of matches that couldn't be scheduled

---

#### `printScheduleSummary(matches: Match[], courts: Court[], tracks: Track[]): void`

Prints a formatted schedule summary to the console.

**Parameters:**

- `matches`: Match[] - Array of matches to display
- `courts`: Court[] - Array of courts
- `tracks`: Track[] - Array of tracks

---

### Types

#### `SchedulerConfigDTO`

```typescript
interface SchedulerConfigDTO {
  courts: CourtDTO[];
  matches: MatchDTO[];
  tracks: TrackDTO[];
  constraints: {
    TOURNAMENT_DAYS: TournamentDayDTO[];
    MATCH_DURATION_MS: number;
    MIN_PLAYER_BREAK_MS: number;
    COURT_PREP_TIME_MS: number;
    STAGE_REST_MS: number;
  };
}
```

#### `PlayerDTO`

```typescript
interface PlayerDTO {
  id: number;
  name: string;
  unavailableSlots?: unavailableSlotsDTO[];
}
```

#### `TeamDTO`

```typescript
interface TeamDTO {
  id: number;
  player1: PlayerDTO;
  player2: PlayerDTO;
}
```

#### `MatchDTO`

```typescript
interface MatchDTO {
  id: number;
  trackId: number;
  stage: number;
  team1: TeamDTO | null;
  team2: TeamDTO | null;
  estimatedDuration: number;
}
```

#### `CourtDTO`

```typescript
interface CourtDTO {
  id: number;
  name: string;
  unavailableSlots?: unavailableSlotsDTO[];
}
```

#### `TournamentDayDTO`

```typescript
interface TournamentDayDTO {
  startTime: string; // ISO 8601 format
  endTime: string; // ISO 8601 format
  unavailableSlots?: unavailableSlotsDTO[];
}
```

## 🏗️ Architecture

### Project Structure

```
src/
├── config/              # Configuration and initialization
│   ├── config.ts        # DTO to internal model conversion
│   ├── config.types.ts  # DTO type definitions
│   └── index.ts         # Public exports
├── core/                # Core scheduling logic
│   ├── constraints.ts   # Constraint implementations
│   ├── models.ts        # Internal data models
│   └── scheduler.ts     # Main scheduling algorithm
├── reporting/           # Output formatting
│   ├── reporting.ts     # Schedule report generation
│   └── index.ts         # Public exports
├── utils/               # Utility functions
│   ├── utils.ts         # Helper functions
│   └── index.ts         # Public exports
├── main.ts              # Application entry point
└── mock.ts              # Example/mock data
```

### Scheduling Algorithm

The scheduler uses a **greedy algorithm with constraint satisfaction**:

1. **Stage-by-Stage Processing**: Matches are scheduled stage by stage to ensure dependencies are met
2. **Priority Queue**: Within each stage, matches are prioritized (currently by duration)
3. **Candidate Time Collection**: For each match, the algorithm collects potential start times from:
   - Stage earliest start time
   - Player availability (after their scheduled matches + break time)
   - Court availability (after scheduled matches + prep time)
   - Tournament day start times
   - Break end times
4. **Constraint Checking**: For each candidate time and court combination, verify:
   - Tournament hours constraint
   - Court availability constraint
   - Player availability constraint
5. **Assignment**: First valid slot is assigned, and schedules are updated
6. **Binary Search Optimization**: Uses binary search for efficient schedule slot insertion

### Constraint System

The constraint system is extensible. Each constraint implements the `Constraint` interface:

```typescript
interface Constraint {
  isSatisfied(
    match: Match,
    court: Court,
    startTime: Date,
    endTime: Date,
    context: SchedulerContext["constraints"]
  ): boolean;
}
```

Built-in constraints:

- **TournamentHoursConstraint**: Ensures matches are within operating hours
- **CourtAvailabilityConstraint**: Ensures courts are available
- **PlayerAvailabilityConstraint**: Ensures players are available with proper rest

To add custom constraints, implement this interface and add to the constraints array in `scheduler.ts`.

## 🔧 Development

### Building

```bash
npm run build
```

### Running

```bash
node dist/main.js
```

### Linting

```bash
npx eslint .
```

## 📝 Notes

- All times must be in ISO 8601 format (`YYYY-MM-DDTHH:mm:ss`)
- All durations are in milliseconds
- The scheduler processes stages sequentially, ensuring stage dependencies are maintained
- Matches with `null` teams (TBD) are still scheduled but will show as "TBD vs TBD" in reports
- The algorithm is greedy and may not always find the optimal solution, but provides good results efficiently

## 🤝 Contributing

Contributions are welcome! Areas for improvement:

- Additional constraint types (e.g., referee availability)
- Optimization algorithms (e.g., backtracking, genetic algorithms)
- Support for single-elimination brackets with automatic team progression
- Web UI for configuration and visualization
- Export to various formats (PDF, CSV, iCal)

## 📄 License

ISC

---

**Built with TypeScript** | Uses `@datastructures-js/priority-queue` for efficient match queuing
