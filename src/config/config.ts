import type { TeamDTO, SchedulerConfigDTO } from "./config.types";
import type {
  Constraints,
  TournamentDay,
  SchedulerContext,
} from "../core/models";
import { type ScheduleSlot, type Court, Match } from "../core/models";

function createTeam(team?: TeamDTO | null) {
  if (!team) return null;

  return {
    id: team.id,
    player1: {
      id: team.player1.id,
      name: team.player1.name,
      schedule: [] as ScheduleSlot[],
    },
    player2: {
      id: team.player2.id,
      name: team.player2.name,
      schedule: [] as ScheduleSlot[],
    },
  };
}

export function initializeFromDTO(config: SchedulerConfigDTO) {
  const tournamentDays: TournamentDay[] =
    config.constraints.TOURNAMENT_DAYS.map((d) => ({
      startTime: new Date(d.startTime),
      endTime: new Date(d.endTime),
      breakStartTime: new Date(d.breakStartTime),
      breakEndTime: new Date(d.breakEndTime),
    }));

  const courts: Court[] = config.courts.map((c) => ({
    ...c,
    schedule: [] as ScheduleSlot[],
  }));

  const matches: Match[] = config.matches.map(
    (m) =>
      new Match(
        m.id,
        m.trackId,
        m.stage,
        createTeam(m.team1),
        createTeam(m.team2),
        m.estimatedDuration
      )
  );

  const stages = new Map<number, Match[]>();
  for (const match of matches) {
    if (!stages.has(match.stage)) {
      stages.set(match.stage, []);
    }
    stages.get(match.stage)!.push(match);
  }

  const constraints: Constraints = {
    MATCH_DURATION_MS: config.constraints.MATCH_DURATION_MS,
    MIN_PLAYER_BREAK_MS: config.constraints.MIN_PLAYER_BREAK_MS,
    COURT_PREP_TIME_MS: config.constraints.COURT_PREP_TIME_MS,
    STAGE_REST_MS: config.constraints.STAGE_REST_MS,
    TOURNAMENT_DAYS: tournamentDays,
  };

  return {
    courts,
    stages,
    constraints,
  } as SchedulerContext;
}
