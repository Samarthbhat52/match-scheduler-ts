import type {
  Court,
  SchedulerContext,
  TournamentDay,
  Team,
  Player,
  Constraints,
  ScheduleSlot,
  TournamentBreak,
  Track,
} from "../core/models";
import type { SchedulerConfigDTO, PlayerDTO, TeamDTO } from "./config.types";
import { Match } from "../core/models";

export function initializeFromDTO(
  config: SchedulerConfigDTO
): SchedulerContext {
  const tournamentDays: TournamentDay[] =
    config.constraints.TOURNAMENT_DAYS.map((d) => ({
      startTime: new Date(d.startTime),
      endTime: new Date(d.endTime),
      breakTimes: d.unavailableSlots
        ? d.unavailableSlots.map(
            (t) =>
              ({
                startTime: new Date(t.startTime),
                endTime: new Date(t.endTime),
              } as TournamentBreak)
          )
        : [],
    }));

  const courts: Court[] = config.courts.map((c) => ({
    ...c,
    schedule: c.unavailableSlots
      ? c.unavailableSlots.map((t) => [
          new Date(t.startTime),
          new Date(t.endTime),
        ])
      : ([] as ScheduleSlot[]),
  }));

  const players = new Map<number, Player>();
  const teams = new Map<number, Team>();

  const getOrCreatePlayer = (playerDto: PlayerDTO): Player => {
    if (players.has(playerDto.id)) {
      return players.get(playerDto.id)!;
    }
    const newPlayer: Player = {
      id: playerDto.id,
      name: playerDto.name,
      schedule: playerDto.unavailableSlots
        ? playerDto.unavailableSlots.map((t) => [
            new Date(t.startTime),
            new Date(t.endTime),
          ])
        : ([] as ScheduleSlot[]),
    };
    players.set(playerDto.id, newPlayer);
    return newPlayer;
  };

  const getOrCreateTeam = (teamDto: TeamDTO | null): Team | null => {
    if (!teamDto) return null;

    if (teams.has(teamDto.id)) {
      return teams.get(teamDto.id)!;
    }

    const player1 = getOrCreatePlayer(teamDto.player1);
    const player2 = teamDto.player2
      ? getOrCreatePlayer(teamDto.player2)
      : undefined;

    const newTeam: Team = {
      id: teamDto.id,
      player1,
      player2,
    };
    teams.set(teamDto.id, newTeam);
    return newTeam;
  };

  const matches: Match[] = config.matches.map(
    (m) =>
      new Match(
        m.id,
        m.trackId,
        m.stage,
        getOrCreateTeam(m.team1),
        getOrCreateTeam(m.team2),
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

  const tracks = config.tracks.map((t) => ({
    id: t.id,
    name: t.name,
  })) as Track[];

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
    tracks,
    constraints,
  };
}
