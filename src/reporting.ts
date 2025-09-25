import type { Player, Court, Team } from "./models";
import { Match } from "./models";
import { TOURNAMENT_DAYS } from "./config";

type TrackInfo = { name: string };

export function printScheduleSummary(
  matches: Match[],
  players: Map<number, Player>,
  courts: Court[],
  tracks: Map<number, TrackInfo>,
  teams: Map<number, Team>,
): void {
  console.log("\n" + "=".repeat(95));
  console.log(" ".repeat(32) + "TOURNAMENT SCHEDULE SUMMARY");
  console.log("=".repeat(95));

  const courtMap = new Map(courts.map((c) => [c.id, c.name]));
  const scheduledByStage = new Map<number, Match[]>();
  const unscheduledMatches: Match[] = [];

  // Group matches by stage or as unscheduled
  for (const match of matches) {
    if (match.scheduledStartTime) {
      if (!scheduledByStage.has(match.stage)) {
        scheduledByStage.set(match.stage, []);
      }
      scheduledByStage.get(match.stage)!.push(match);
    } else {
      unscheduledMatches.push(match);
    }
  }

  const header = `ID   | Stage | Track      | Teams                                 | Date         | Time                 | Court       `;
  const divider = "-".repeat(header.length);

  const sortedStages = Array.from(scheduledByStage.keys()).sort(
    (a, b) => a - b,
  );

  for (const stage of sortedStages) {
    console.log(`\n--- STAGE ${stage} ---`);
    console.log(header);
    console.log(divider);

    const stageMatches = scheduledByStage.get(stage)!;
    stageMatches.sort(
      (a, b) =>
        a.scheduledStartTime!.getTime() - b.scheduledStartTime!.getTime() ||
        a.id - b.id,
    );

    for (const match of stageMatches) {
      const trackName =
        tracks.get(match.trackId)?.name.padEnd(10) ?? "N/A".padEnd(10);
      let teamsStr = "TBD vs TBD";
      if (match.team1Id && match.team2Id) {
        const t1 = teams.get(match.team1Id)!;
        const t2 = teams.get(match.team2Id)!;
        const p1 = players.get(t1.player1Id)!.name;
        const p2 = players.get(t1.player2Id)!.name;
        const p3 = players.get(t2.player1Id)!.name;
        const p4 = players.get(t2.player2Id)!.name;
        teamsStr = `${p1}/${p2} vs ${p3}/${p4}`;
      }

      const start = match.scheduledStartTime!;
      const end = new Date(start.getTime() + match.estimatedDuration);
      const dateStr = start.toISOString().split("T")[0];
      const timeOpts: Intl.DateTimeFormatOptions = {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      };
      const timeStr = `${start.toLocaleTimeString("en-US", timeOpts)} - ${end.toLocaleTimeString("en-US", timeOpts)}`;
      const courtStr = courtMap.get(match.assignedCourtId!) ?? "N/A";

      console.log(
        `${String(match.id).padEnd(4)} | ${String(stage).padEnd(5)} | ${trackName} | ${teamsStr.padEnd(37)} | ${dateStr.padEnd(12)} | ${timeStr.padEnd(20)} | ${courtStr.padEnd(12)}`,
      );
    }
  }

  if (unscheduledMatches.length > 0) {
    console.log("\n--- UNSCHEDULED MATCHES ---");
    console.log(`ID   | Stage | Track      | Reason`);
    console.log("-".repeat(40));
    for (const match of unscheduledMatches) {
      const trackName =
        tracks.get(match.trackId)?.name.padEnd(10) ?? "N/A".padEnd(10);
      console.log(
        `${String(match.id).padEnd(4)} | ${String(match.stage).padEnd(5)} | ${trackName} | Could not find a valid slot.`,
      );
    }
  }

  // --- ADDED: Section for tournament hours and breaks ---
  console.log("\n" + "-".repeat(95));
  console.log("Tournament Hours & Breaks");
  console.log("-".repeat(95));
  const timeOpts: Intl.DateTimeFormatOptions = {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  };
  for (const day of TOURNAMENT_DAYS) {
    const date = day.startTime.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const playTime = `${day.startTime.toLocaleTimeString("en-US", timeOpts)} - ${day.endTime.toLocaleTimeString("en-US", timeOpts)}`;
    const breakTime = `${day.breakStartTime.toLocaleTimeString("en-US", timeOpts)} - ${day.breakEndTime.toLocaleTimeString("en-US", timeOpts)}`;
    console.log(
      `${date.padEnd(40)} | Play: ${playTime.padEnd(22)} | Break: ${breakTime}`,
    );
  }

  console.log("=".repeat(95) + "\n");
}
