import type { Court, Player, Team } from "./models";
import { Match } from "./models";
import { TOURNAMENT_DAYS, MIN_PLAYER_BREAK_MS } from "./config";
import { isSlotFree } from "./utils";

export interface SchedulingContext {
  players: Map<number, Player>;
  teams: Map<number, Team>;
}

export interface Constraint {
  isSatisfied(
    match: Match,
    court: Court,
    startTime: Date,
    endTime: Date,
    context: SchedulingContext
  ): boolean;
}

export class TournamentHoursConstraint implements Constraint {
  isSatisfied(_m: any, _c: any, startTime: Date, endTime: Date): boolean {
    for (const day of TOURNAMENT_DAYS) {
      const startMs = startTime.getTime();
      const endMs = endTime.getTime();

      if (
        startMs >= day.startTime.getTime() &&
        endMs <= day.endTime.getTime()
      ) {
        if (
          endMs <= day.breakStartTime.getTime() ||
          startMs >= day.breakEndTime.getTime()
        ) {
          return true;
        }
      }
    }
    return false;
  }
}

export class CourtAvailabilityConstraint implements Constraint {
  isSatisfied(_m: any, court: Court, startTime: Date, endTime: Date): boolean {
    return isSlotFree(court.schedule, startTime, endTime);
  }
}

export class PlayerAvailabilityConstraint implements Constraint {
  isSatisfied(
    match: Match,
    _c: any,
    startTime: Date,
    endTime: Date,
    context: SchedulingContext
  ): boolean {
    if (!match.team1Id || !match.team2Id) {
      return true;
    }
    const playerBusyStart = new Date(startTime.getTime() - MIN_PLAYER_BREAK_MS);
    const playerBusyEnd = new Date(endTime.getTime() + MIN_PLAYER_BREAK_MS);

    const playerIds = match.getPlayerIds(context.teams);
    for (const playerId of playerIds) {
      const player = context.players.get(playerId);
      if (
        player &&
        !isSlotFree(player.schedule, playerBusyStart, playerBusyEnd)
      ) {
        return false;
      }
    }
    return true;
  }
}
