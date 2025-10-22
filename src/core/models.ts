export type ScheduleSlot = [Date, Date];

export type SchedulerContext = {
  stages: Map<number, Match[]>;
  courts: Court[];
  tracks: Track[];
  constraints: Constraints;
};

export interface TournamentBreak {
  startTime: Date;
  endTime: Date;
}

export interface TournamentDay {
  startTime: Date;
  endTime: Date;
  breakTimes: TournamentBreak[];
}

export interface Constraints {
  TOURNAMENT_DAYS: TournamentDay[];
  MATCH_DURATION_MS: number;
  MIN_PLAYER_BREAK_MS: number;
  COURT_PREP_TIME_MS: number;
  STAGE_REST_MS: number;
}

export interface Player {
  id: number;
  name: string;
  schedule: ScheduleSlot[];
}

export interface Team {
  id: number;
  player1: Player;
  player2?: Player;
}

export interface Court {
  id: number;
  name: string;
  schedule: ScheduleSlot[];
}

export interface Track {
  id: number;
  name: string;
}

export class Match {
  public priority: number;

  constructor(
    public id: number,
    public trackId: number,
    public stage: number,
    public team1: Team | null,
    public team2: Team | null,
    public estimatedDuration: number,
    public scheduledStartTime: Date | null = null,
    public assignedCourtId: Court | null = null
  ) {
    this.priority = -(this.estimatedDuration / 1000);
  }

  getPlayers(): Player[] {
    if (!this.team1 || !this.team2) {
      return [];
    }

    const players: Player[] = [this.team1.player1];

    if (this.team1.player2) {
      players.push(this.team1.player2);
    }

    players.push(this.team2.player1);

    if (this.team2.player2) {
      players.push(this.team2.player2);
    }

    return players;
  }
}
