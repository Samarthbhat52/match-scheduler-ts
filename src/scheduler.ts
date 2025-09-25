import { MinPriorityQueue } from "@datastructures-js/priority-queue";
import type { Court, Player, Team } from "./models";
import { Match } from "./models";
import {
  Constraint,
  SchedulingContext,
  TournamentHoursConstraint,
  CourtAvailabilityConstraint,
  PlayerAvailabilityConstraint,
} from "./constraints";
import {
  TOURNAMENT_DAYS,
  COURT_PREP_TIME_MS,
  MIN_PLAYER_BREAK_MS,
  STAGE_REST_MS,
} from "./config";
import { insertSorted } from "./utils";

function findBestSlot(
  match: Match,
  courts: Court[],
  context: SchedulingContext,
  stageEarliestStart: Date
): { startTime: Date; courtId: number } | null {
  const potentialStartTimes = new Set<number>([
    Math.max(match.earliestStartTime.getTime(), stageEarliestStart.getTime()),
  ]);

  // Add all the start times each player can potentially start at.
  const playerIds = match.getPlayerIds(context.teams);
  for (const playerId of playerIds) {
    const player = context.players.get(playerId);
    player?.schedule.forEach(([, busyEnd]) => {
      potentialStartTimes.add(busyEnd.getTime() + MIN_PLAYER_BREAK_MS);
    });
  }

  // Add all the start times each court can potentially accommodate.
  for (const court of courts) {
    court.schedule.forEach(([, busyEnd]) => {
      potentialStartTimes.add(busyEnd.getTime() + COURT_PREP_TIME_MS);
    });
  }

  // New tournament day or end of a break can also be added.
  for (const day of TOURNAMENT_DAYS) {
    potentialStartTimes.add(day.startTime.getTime());
    potentialStartTimes.add(day.breakEndTime.getTime());
  }

  const constraints: Constraint[] = [
    new TournamentHoursConstraint(),
    new CourtAvailabilityConstraint(),
    new PlayerAvailabilityConstraint(),
  ];

  const sortedTimes = Array.from(potentialStartTimes).sort((a, b) => a - b);

  for (const timeMs of sortedTimes) {
    const startTime = new Date(timeMs);
    if (startTime < match.earliestStartTime) continue;
    if (startTime < stageEarliestStart) continue;

    const endTime = new Date(startTime.getTime() + match.estimatedDuration);

    for (const court of courts) {
      const isValid = constraints.every((c) =>
        c.isSatisfied(match, court, startTime, endTime, context)
      );
      if (isValid) {
        return { startTime, courtId: court.id };
      }
    }
  }

  return null;
}

export function runScheduler(
  stages: Map<number, Match[]>,
  courts: Court[],
  players: Map<number, Player>,
  teams: Map<number, Team>
): { success: boolean; scheduledMatches: Match[] } {
  const scheduledMatches: Match[] = [];
  const context: SchedulingContext = { players, teams };

  let stageEarliestStart = new Date(0);

  for (const stage of stages.keys()) {
    console.log(`Scheduling Stage ${stage}...`);
    const matches = stages.get(stage)!;

    // Priority queue for stage
    const priorityQueue = new MinPriorityQueue<Match>(
      (m) => m.priority[0] * 1000 + m.priority[1]
    );
    matches.forEach((m) => priorityQueue.enqueue(m));

    let stageLastFinish = stageEarliestStart;

    while (!priorityQueue.isEmpty()) {
      const currentMatch = priorityQueue.dequeue();

      const slot = findBestSlot(
        currentMatch,
        courts,
        context,
        stageEarliestStart
      );

      if (slot) {
        const { startTime, courtId } = slot;
        const endTime = new Date(
          startTime.getTime() + currentMatch.estimatedDuration
        );

        currentMatch.scheduledStartTime = startTime;
        currentMatch.assignedCourtId = courtId;

        const court = courts.find((c) => c.id === courtId)!;
        insertSorted(court.schedule, [startTime, endTime]);

        const playerIds = currentMatch.getPlayerIds(teams);
        playerIds.forEach((id) => {
          const player = players.get(id)!;
          insertSorted(player.schedule, [startTime, endTime]);
        });

        scheduledMatches.push(currentMatch);

        // Track last finish time for rest period
        if (endTime > stageLastFinish) {
          stageLastFinish = endTime;
        }
      } else {
        console.error(
          `!!! FAILED to schedule Match ID: ${currentMatch.id} (Stage ${stage})`
        );
        const remaining = priorityQueue.toArray();
        return {
          success: false,
          scheduledMatches: [...scheduledMatches, currentMatch, ...remaining],
        };
      }
    }

    stageEarliestStart = new Date(stageLastFinish.getTime() + STAGE_REST_MS);
  }

  console.log(`Successfully scheduled ${scheduledMatches.length} matches.`);
  return { success: true, scheduledMatches };
}
