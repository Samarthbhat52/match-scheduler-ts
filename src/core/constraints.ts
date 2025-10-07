import type { Court, Player, SchedulerContext, Team } from "./models";
import { Match } from "./models";
import { isSlotFree } from "../utils";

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
    context: SchedulerContext["constraints"],
  ): boolean;
}

export class TournamentHoursConstraint implements Constraint {
  isSatisfied(
    _m: any,
    _c: any,
    startTime: Date,
    endTime: Date,
    ctx: SchedulerContext["constraints"],
  ): boolean {
    const startMs = startTime.getTime();
    const endMs = endTime.getTime();

    for (const day of ctx.TOURNAMENT_DAYS) {
      const dayStart = day.startTime.getTime();
      const dayEnd = day.endTime.getTime();

      if (startMs >= dayStart && endMs <= dayEnd) {
        for (const breakTime of day.breakTimes) {
          const breakStart = breakTime.startTime.getTime();
          const breakEnd = breakTime.endTime.getTime();

          if (startMs < breakEnd && endMs > breakStart) {
            return false;
          }
        }
        return true;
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
    ctx: SchedulerContext["constraints"],
  ): boolean {
    if (!match.team1 || !match.team2) {
      return true;
    }
    const playerBusyStart = new Date(
      startTime.getTime() - ctx.MIN_PLAYER_BREAK_MS,
    );
    const playerBusyEnd = new Date(endTime.getTime() + ctx.MIN_PLAYER_BREAK_MS);

    const players = match.getPlayers();
    for (const player of players) {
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
