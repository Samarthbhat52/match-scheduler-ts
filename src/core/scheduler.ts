import { MinPriorityQueue } from "@datastructures-js/priority-queue";
import { type Court, type SchedulerContext, Match } from "./models";
import {
  Constraint,
  TournamentHoursConstraint,
  CourtAvailabilityConstraint,
  PlayerAvailabilityConstraint,
} from "./constraints";
import { insertSorted } from "../utils";

function collectCandidateStartTimes(
  match: Match,
  courts: Court[],
  stageEarliestStart: Date,
  constraints: SchedulerContext["constraints"]
) {
  const candidates = new Set<number>([stageEarliestStart.getTime()]);

  // Players
  for (const player of match.getPlayers()) {
    for (const [, busyEnd] of player.schedule) {
      candidates.add(busyEnd.getTime() + constraints.MIN_PLAYER_BREAK_MS);
    }
  }

  // Courts
  for (const court of courts) {
    for (const [, busyEnd] of court.schedule) {
      candidates.add(busyEnd.getTime() + constraints.COURT_PREP_TIME_MS);
    }
  }

  // Tournament days
  for (const { startTime, breakTimes } of constraints.TOURNAMENT_DAYS) {
    candidates.add(startTime.getTime());
    for (const { endTime } of breakTimes) {
      candidates.add(endTime.getTime());
    }
  }

  return Array.from(candidates).sort((a, b) => a - b);
}

function isSlotValid(
  constraints: Constraint[],
  match: Match,
  court: Court,
  startTime: Date,
  endTime: Date,
  ctx: SchedulerContext["constraints"]
) {
  return constraints.every((c) =>
    c.isSatisfied(match, court, startTime, endTime, ctx)
  );
}

function findBestSlot(
  match: Match,
  ctx: SchedulerContext,
  stageEarliestStart: Date
) {
  const constraints: Constraint[] = [
    new TournamentHoursConstraint(),
    new CourtAvailabilityConstraint(),
    new PlayerAvailabilityConstraint(),
  ];

  const candidateTimes = collectCandidateStartTimes(
    match,
    ctx.courts,
    stageEarliestStart,
    ctx.constraints
  );

  for (const timeMs of candidateTimes) {
    const startTime = new Date(timeMs);
    if (startTime < stageEarliestStart) continue;

    const endTime = new Date(startTime.getTime() + match.estimatedDuration);

    for (const court of ctx.courts) {
      if (
        isSlotValid(
          constraints,
          match,
          court,
          startTime,
          endTime,
          ctx.constraints
        )
      ) {
        return { startTime, court };
      }
    }
  }
  return null;
}

function assignMatchToCourt(match: Match, court: Court, startTime: Date) {
  const endTime = new Date(startTime.getTime() + match.estimatedDuration);

  match.scheduledStartTime = startTime;
  match.assignedCourtId = court;

  insertSorted(court.schedule, [startTime, endTime]);

  for (const player of match.getPlayers()) {
    insertSorted(player.schedule, [startTime, endTime]);
  }

  return endTime;
}

export function runScheduler(ctx: SchedulerContext) {
  const scheduledMatches: Match[] = [];
  const unscheduledMatches: Match[] = [];
  let stageEarliestStart = new Date(0);

  for (const [stage, matches] of ctx.stages) {
    const queue = new MinPriorityQueue<Match>((m) => m.priority);
    matches.forEach((m) => queue.enqueue(m));

    let lastFinishForStage = stageEarliestStart;

    while (!queue.isEmpty()) {
      const match = queue.dequeue()!;
      const slot = findBestSlot(match, ctx, stageEarliestStart);

      if (slot) {
        const { startTime, court } = slot;
        const finishTime = assignMatchToCourt(match, court, startTime);

        scheduledMatches.push(match);
        lastFinishForStage =
          finishTime > lastFinishForStage ? finishTime : lastFinishForStage;
      } else {
        console.error(
          `[Error]: FAILED to schedule Match ${match.id} (Stage ${stage})`
        );
        unscheduledMatches.push(match);
      }
    }

    stageEarliestStart = new Date(
      lastFinishForStage.getTime() + ctx.constraints.STAGE_REST_MS
    );
  }

  console.log(
    `[Info]: Scheduled: ${scheduledMatches.length}, Unscheduled: ${unscheduledMatches.length}`
  );

  return { scheduled: scheduledMatches, unscheduled: unscheduledMatches };
}
