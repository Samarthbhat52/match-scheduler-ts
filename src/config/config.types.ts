export interface TournamentBreakDTO {
  startTime: string;
  endTime: string;
}

export interface TournamentDayDTO {
  startTime: string;
  endTime: string;
  breakTimes: TournamentBreakDTO[];
}

export interface PlayerDTO {
  id: number;
  name: string;
}

export interface TeamDTO {
  id: number;
  player1: PlayerDTO;
  player2: PlayerDTO;
}

export interface CourtDTO {
  id: number;
  name: string;
}

export interface MatchDTO {
  id: number;
  trackId: number;
  stage: number;
  team1: TeamDTO | null;
  team2: TeamDTO | null;
  estimatedDuration: number;
}

export interface SchedulerConfigDTO {
  courts: CourtDTO[];
  matches: MatchDTO[];
  constraints: {
    TOURNAMENT_DAYS: TournamentDayDTO[];
    MATCH_DURATION_MS: number;
    MIN_PLAYER_BREAK_MS: number;
    COURT_PREP_TIME_MS: number;
    STAGE_REST_MS: number;
  };
}
