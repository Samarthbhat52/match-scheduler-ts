import { MinPriorityQueue } from "@datastructures-js/priority-queue";
import { type Court, Match } from "./models";
import {
  Constraint,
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

function findBestSlot(match: Match, courts: Court[], stageEarliestStart: Date) {
  const potentialStartTimes = new Set<number>([
    Math.max(stageEarliestStart.getTime()),
  ]);

  // Add all the start times each player can potentially start at.
  const players = match.getPlayers();
  for (const player of players) {
    player.schedule.forEach(([, busyEnd]) => {
      potentialStartTimes.add(busyEnd.getTime() + MIN_PLAYER_BREAK_MS);
    });
  }

  // Add all the start times each court can potentially accommodate.
  for (const court of courts) {
    court.schedule.forEach(([, busyEnd]) => {
      potentialStartTimes.add(busyEnd.getTime() + COURT_PREP_TIME_MS);
    });
  }

  // New tournament day or end of a break.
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
    if (startTime < stageEarliestStart) continue;

    const endTime = new Date(startTime.getTime() + match.estimatedDuration);

    for (const court of courts) {
      const isValid = constraints.every((c) =>
        c.isSatisfied(match, court, startTime, endTime)
      );
      if (isValid) {
        return { startTime, court: court };
      }
    }
  }

  return null;
}

export function runScheduler(stages: Map<number, Match[]>, courts: Court[]) {
  // Set up the initial states.
  const scheduledMatches: Match[] = [];
  const unscheduledMatches: Match[] = [];
  let stageEarliestStart = new Date(0);

  // Start batch scheduling (by stage)
  for (const [stage, matches] of stages) {
    // Prepare the priority queue for stage
    const priorityQueue = new MinPriorityQueue<Match>((m) => m.priority);
    matches.forEach((m) => priorityQueue.enqueue(m));

    // After the last match for the stage is scheduled,
    // This value will be used to calculate when the next stage should start.
    let stageLastFinish = stageEarliestStart;

    while (!priorityQueue.isEmpty()) {
      const currentMatch = priorityQueue.dequeue();
      const slot = findBestSlot(currentMatch, courts, stageEarliestStart);

      if (slot) {
        const { startTime, court: assignedCourt } = slot;
        const endTime = new Date(
          startTime.getTime() + currentMatch.estimatedDuration
        );

        // Update match details
        currentMatch.scheduledStartTime = startTime;
        currentMatch.assignedCourtId = assignedCourt;

        // Update court schedule
        const court = courts.find((c) => c.id === assignedCourt.id)!;
        insertSorted(court.schedule, [startTime, endTime]);

        // Update player schedule
        const players = currentMatch.getPlayers();
        players.forEach((player) => {
          insertSorted(player.schedule, [startTime, endTime]);
        });

        scheduledMatches.push(currentMatch);

        // Track last finish time for rest period
        if (endTime > stageLastFinish) {
          stageLastFinish = endTime;
        }
      } else {
        console.error(
          `[Error]: FAILED to schedule Match ID: ${currentMatch.id} (Stage ${stage})`
        );
        unscheduledMatches.push(currentMatch);
      }
    }

    // Update the time when the next stage should start.
    stageEarliestStart = new Date(stageLastFinish.getTime() + STAGE_REST_MS);
  }

  console.log(
    `[Info]: Successfully scheduled ${scheduledMatches.length} matches.`
  );
  return { scheduled: scheduledMatches, unscheduled: unscheduledMatches };
}
